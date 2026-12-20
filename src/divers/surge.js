import * as T from "three";
import { generator } from "../environment/terrain.js";
import { createGloves } from "./gloves.js";

// A thin sheet of aerated water curls back at the edge of the jet. Two
// broken highlights run round the same crest, with a darker trough between.
function makeCurl() {
  const curl = new T.Mesh(
    new T.RingGeometry(0.62, 1.1, 160),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      uniforms: { age: { value: 0 }, strength: { value: 0 } },
      vertexShader: `
        uniform float age;
        varying vec2 sheet;
        varying float height;
        void main(){
          float a=atan(position.y,position.x);
          float r=length(position.xy);
          float fold=.072*sin(3.*a+2.8*age)+.039*cos(7.*a-4.*age)+.026*sin(13.*a+3.*age);
          vec3 p=position*(1.+fold);
          p.y*=.84;
          p.z=.22*r+.067*sin(4.*a-2.*age)+fold*.65;
          sheet=position.xy;
          height=(modelMatrix*vec4(p,1.)).y;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader: `
        uniform float age,strength;
        varying vec2 sheet;
        varying float height;
        void main(){
          float a=atan(sheet.y,sheet.x);
          float ripple=.013*sin(a*23.-6.*age)+.008*cos(41.*a+7.*age);
          float edge=length(sheet)-.88+ripple;
          float foam=.51+.29*sin(8.*a+3.*age)+.21*cos(17.*a-5.*age);
          float rim=1.-smoothstep(.002,.036,abs(edge));
          float trough=1.-smoothstep(.0,.08,abs(edge+.048));
          float inner=1.-smoothstep(.0,.023,abs(edge+.104+.024*sin(11.*a-age*6.)));
          vec3 light=mix(vec3(.01,.16,.22),vec3(.83,.98,1.),min(1.,rim+inner));
          float alpha=strength*foam*(.57*rim+.23*trough+.34*inner);
          gl_FragColor=vec4(light,alpha*(1.-smoothstep(-.13,.04,height)));
        }`,
    }),
  );
  curl.name = "Water push ripples";
  curl.frustumCulled = false;
  curl.renderOrder = 3;
  return curl;
}

// The particle positions and the volume sampled by the schools share the
// same local frame. Once released the jet travels independently of the mask.
export function createSurge(scene) {
  const rand = generator(317);
  const n = 940;
  const geo = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(n * 3), 3);
  pos.setUsage(T.DynamicDrawUsage);
  geo.setAttribute("position", pos);
  const sizes = new Float32Array(n);
  const seeds = Array.from({ length: n }, (_, i) => {
    sizes[i] = 0.004 + rand() ** 2.6 * 0.031;
    const rim = i < n * 0.62;
    return {
      angle: rand() * Math.PI * 2,
      distance: rim ? 0.78 + 0.2 * rand() : 0.14 + 0.66 * rand(),
      lag: rim ? 0.09 * rand() : rand() * 0.67,
      phase: rand() * Math.PI * 2,
    };
  });
  geo.setAttribute("diameter", new T.BufferAttribute(sizes, 1));
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { pixels: { value: 900 }, strength: { value: 0 } },
    vertexShader: `
      attribute float diameter;
      uniform float strength,pixels;
      varying float alpha;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        float depth=max(.08,-eye.z);
        gl_PointSize=clamp(.5*diameter*projectionMatrix[1][1]*pixels/depth,1.75,39.);
        gl_Position=projectionMatrix*eye;
        float height=(modelMatrix*vec4(position,1.)).y;
        alpha=strength*smoothstep(.13,.54,depth)*(1.-smoothstep(-.09,.09,height));
      }`,
    fragmentShader: `
      varying float alpha;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float d=length(p);
        float glint=1.-smoothstep(.04,.43,length(p+vec2(.27,.47)));
        float rim=smoothstep(.39,.72,d);
        float shine=.26+.53*rim-.26*p.y+.86*glint;
        gl_FragColor=vec4(mix(vec3(.14,.43,.55),vec3(.93,1.,1.),min(1.,shine)),
          alpha*(.41+.57*rim+.45*glint)*(1.-smoothstep(.7,1.,d)));
      }`,
  });
  const cloud = new T.Points(geo, material);
  cloud.name = "Water push spray";
  cloud.renderOrder = 4;
  cloud.frustumCulled = false;
  const curl = makeCurl();
  cloud.add(curl);
  scene.add(cloud);
  const gloves = createGloves(scene);
  const pulse = (scene.userData.pulse = {
    id: 0,
    origin: new T.Vector3(),
    center: cloud.position,
    forward: new T.Vector3(),
    stroke: 0,
    radius: 0,
    power: 0,
  });
  let start, surfaced;
  function reset() {
    start = -Infinity;
    gloves(0, null);
    cloud.visible = false;
    pulse.power = pulse.radius = pulse.stroke = 0;
  }
  reset();
  return {
    reset,
    push(time, diver, heading, pitch) {
      if (time - start < 0.115) return false;
      start = time;
      surfaced = false;
      pulse.id++;
      cloud.rotation.set(pitch, -heading, 0, "YXZ");
      pulse.forward.set(0, 0, -1).applyQuaternion(cloud.quaternion);
      pulse.origin.copy(diver);
      pulse.origin.y = Math.min(-0.08, diver.y - 0.16);
      return true;
    },
    update(time, current, firstPersonCamera = null) {
      const age = time - start;
      if (age < 0 || age >= 1.05) {
        if (start !== -Infinity) reset();
        return;
      }
      pulse.stroke = age < 0.39 ? Math.sin((age / 0.39) * Math.PI) ** 2 : 0;
      // Fast catch, longer relaxed recovery. Further presses interrupt either phase.
      gloves(Math.min(age * 1.63, 0.255 + age * 0.84), firstPersonCamera);
      const t = age / 1.05;
      const reach = 0.31 + 8.2 * t * (1.72 - 0.72 * t);
      pulse.radius = 0.51 + reach * 0.36;
      pulse.power = Math.min(1, 0.52 + age * 13) * (1 - t ** 3) * 1.68;
      cloud.position
        .copy(pulse.origin)
        .addScaledVector(pulse.forward, reach)
        .addScaledVector(current, age * 0.5);
      // Use the ocean's own foam, flying drops and gravity waves only
      // when the swept water breaks the surface.
      if (
        !surfaced &&
        age >= 0.07 &&
        cloud.position.y + pulse.radius * 0.55 >= 0
      ) {
        surfaced = true;
        scene.userData.splash?.(cloud.position.x, cloud.position.z);
      }
      cloud.visible = true;
      const fade = (1 - t * t) ** 1.65;
      material.uniforms.strength.value = fade;
      material.uniforms.pixels.value = scene.userData.viewHeight || 900;
      curl.scale.setScalar(pulse.radius);
      curl.material.uniforms.age.value = age;
      curl.material.uniforms.strength.value = fade * Math.min(1, reach * 0.72);
      for (let i = 0; i < n; i++) {
        const { angle, distance, lag, phase } = seeds[i];
        const a = angle + age * (1.17 - distance);
        const spin = phase + age * (6 + lag);
        const r =
          pulse.radius *
          (distance + 0.094 * Math.sin(spin)) *
          (1 - lag * 0.82 + 0.08 * Math.sin(3 * a + age * 2.8));
        pos.setXYZ(
          i,
          r * Math.cos(a),
          r * Math.sin(a) * 0.84 + age * 0.22 * Math.sin(phase),
          (0.15 + 0.13 * Math.cos(spin)) * r + lag * reach,
        );
      }
      pos.needsUpdate = true;
    },
  };
}

import * as T from "three";
import { frogPower } from "../controls/swimming.js";
import { generator } from "../environment/terrain.js";

// A moving fin sheds a short trail over soft sediment. Work in world space
// so the cloud remains at the kick site and drifts after the swimmer leaves.
export function createSilt(scene, floor) {
  const random = generator(8972),
    capacity = 540;
  const plume = Array.from({ length: capacity }, () => ({
    p: new T.Vector3(),
    v: new T.Vector3(),
    age: 10,
    life: 1,
    width: 0,
  }));
  const geo = new T.BufferGeometry();
  const position = new T.BufferAttribute(new Float32Array(capacity * 3), 3);
  const size = new T.BufferAttribute(new Float32Array(capacity), 1);
  const strength = new T.BufferAttribute(new Float32Array(capacity), 1);
  geo.setAttribute("position", position);
  geo.setAttribute("size", size);
  geo.setAttribute("strength", strength);
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { pixels: { value: 900 }, clarity: { value: 12 } },
    vertexShader: `
      attribute float size,strength;
      varying float opacity;
      uniform float pixels,clarity;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(size*projectionMatrix[1][1]*pixels/max(.12,-p.z),2.,143.);
        opacity=strength*smoothstep(.04,.65,-p.z)*exp(p.z/clarity);
      }`,
    fragmentShader: `
      varying float opacity;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        gl_FragColor=vec4(.53,.58,.51,opacity*pow(max(0.,1.-dot(q,q)),2.));
      }`,
  });
  const cloud = new T.Points(geo, material);
  cloud.frustumCulled = false;
  cloud.renderOrder = 3;
  cloud.name = "Disturbed sediment";
  scene.add(cloud);
  const kick = new T.Vector3();
  let cursor = 0,
    last = 0;
  return function update(t, diver, swimmer, current, camera) {
    const dt = T.MathUtils.clamp(t - last, 0, 0.2);
    last = t;
    const { phase, forward, side, lift } = swimmer.stroke;
    const thrust = Math.min(1, Math.hypot(forward, side, lift));
    const a = swimmer.heading,
      h = Math.cos(a),
      s = Math.sin(a);
    if (thrust > 0.12 && diver.y < -1) {
      for (const foot of [-1, 1]) {
        const power = frogPower(phase);
        const x = diver.x - 1.74 * s + foot * 0.18 * h,
          z = diver.z + 1.74 * h + foot * 0.18 * s;
        const bottom = floor(x, z);
        const gap = diver.y - 1.67 * Math.sin(swimmer.pitch) - bottom;
        if (gap < 0 || gap > 1.62 || floor.rock?.(x, z) > 0.54) continue;
        const chance = dt * thrust * power * (1.62 - gap) * 126;
        const n = Math.floor(chance + random());
        for (let i = 0; i < n; i++) {
          kick.set(
            x + (random() - 0.5) * 0.33,
            bottom + 0.073,
            z + (random() - 0.5) * 0.33,
          );
          const f = plume[cursor++ % capacity];
          f.p.copy(kick);
          f.v.set(
            -s * 0.31 * forward + (random() - 0.5) * 0.49,
            0.09 + random() * 0.32,
            h * 0.31 * forward + (random() - 0.5) * 0.49,
          );
          f.age = 0;
          f.life = 3.6 + 2.8 * random();
          f.width = 0.043 + 0.121 * random();
        }
      }
    }
    let count = 0;
    for (const f of plume) {
      if (f.age >= f.life) continue;
      f.age += dt;
      f.v.multiplyScalar(Math.exp(-dt * 0.81));
      f.p.addScaledVector(f.v, dt).addScaledVector(current, dt * 0.56);
      f.p.y -= 0.024 * dt;
      const life = f.age / f.life;
      position.setXYZ(count, f.p.x, f.p.y, f.p.z);
      size.setX(count, f.width * (0.76 + 3.8 * life));
      strength.setX(
        count,
        0.29 * Math.sin(Math.PI * Math.min(1, life)) * (1 - life),
      );
      count++;
    }
    cloud.visible = count > 0 && camera.position.y < 0;
    material.uniforms.pixels.value = scene.userData.viewHeight || 900;
    material.uniforms.clarity.value = 1 / (scene.fog?.density || 0.08);
    geo.setDrawRange(0, count);
    position.needsUpdate = size.needsUpdate = strength.needsUpdate = true;
  };
}

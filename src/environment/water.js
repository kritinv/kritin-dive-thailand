import { createSurface, atmosphere } from "./ocean.js";
import * as T from "three";
import { generator } from "./terrain.js";

function noiseMap(random) {
  const n = 256;
  const raw = Float32Array.from({ length: n * n }, random);
  const data = new Uint8Array(n * n * 4);
  function smooth(x, y, k) {
    const a = Math.floor(x / k),
      b = Math.floor(y / k),
      u = x / k - a,
      v = y / k - b;
    const p = (i, j) => raw[((i * k) % n) + ((j * k) % n) * n];
    return (
      ((1 - u) * p(a, b) + u * p(a + 1, b)) * (1 - v) +
      ((1 - u) * p(a, b + 1) + u * p(a + 1, b + 1)) * v
    );
  }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = (j * n + i) * 4;
      data[k] = raw[k / 4] * 255;
      data[k + 1] =
        255 *
        (smooth(i, j, 2) * 0.13 +
          smooth(i, j, 4) * 0.19 +
          smooth(i, j, 8) * 0.25 +
          smooth(i, j, 16) * 0.43);
      data[k + 2] = smooth(i, j, 8) * 255;
      data[k + 3] = 255;
    }
  const tex = new T.DataTexture(data, n, n);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipMapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

const waterFunctions = `
uniform sampler2D diveNoise;
uniform float diveTime;
uniform vec3 diveSun;
uniform float torch;
uniform float airPass;
uniform vec3 lagoon;
uniform float irradiance;
vec3 diveWater(vec3 dir){
  float day=exp(min(0.,cameraPosition.y+9.)*.029);
  float facing=max(dot(dir,diveSun),0.);
  float shallow=smoothstep(-.94,.88,dir.y);
  vec3 sea=mix(lagoon*vec3(.08,.14,.24),lagoon,shallow);
  sea+=vec3(.03,.18,.14)*smoothstep(-.08,.85,dir.y);
  sea+=vec3(.35,.42,.36)*pow(facing,7.);
  // The sun and each viewing ray define a plane. Vary the scattered
  // sunlight by that plane's angle to form continuous shafts below the waves.
  vec3 lateral=normalize(cross(diveSun,vec3(0.,1.,0.)));
  float a=atan(dot(dir,lateral),dot(dir,cross(diveSun,lateral)));
  vec2 q=vec2(a*.61+cameraPosition.x*.004,diveTime*.009+cameraPosition.z*.004);
  float light=texture2D(diveNoise,q).b*.47+texture2D(diveNoise,q*vec2(2.8,-.62)).g*.33+texture2D(diveNoise,q*4.9).g*.2;
  sea+=vec3(.4,.88,.85)*(light-.39)*(.11+.49*facing*facing);
  return sea*day*irradiance+vec3(texture2D(diveNoise,gl_FragCoord.xy/256.).r-.5)*.022;
}
`;

// Inject the same absorption, sun caustics and distance haze into every
// lit material, including the animated instanced fish.
function underwater(material, uniforms) {
  const original = material.onBeforeCompile.bind(material);
  const key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + "-water";
  material.onBeforeCompile = (shader, renderer) => {
    original(shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <fog_pars_vertex>",
        "#include <fog_pars_vertex>\nvarying vec3 diveWorld;",
      )
      .replace(
        "#include <fog_vertex>",
        `
        #include <fog_vertex>
        diveWorld = (mvPosition.xyz * mat3(viewMatrix)) + cameraPosition;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <fog_pars_fragment>",
        "#include <fog_pars_fragment>\nvarying vec3 diveWorld;\n" +
          waterFunctions,
      )
      .replace(
        "#include <fog_fragment>",
        `
        vec3 path=diveWorld-cameraPosition;
        if(airPass>.5){
          if(diveWorld.y<-.03) discard;
        }else if(cameraPosition.y>0.&&diveWorld.y>0.){
          gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.78,.91,.96),smoothstep(64.,480.,length(path))*.23);
        }else{
        float range=length(path);
        float depth=max(-diveWorld.y,0.);
        float k=fogDensity*range;
        float transmission=exp(-.72*k-.59*k*k);
        vec2 w=(diveWorld.xz-diveWorld.y*diveSun.xz)*.082;
        vec2 twist=texture2D(diveNoise,w*.28+vec2(.003,.009)*diveTime).gb;
        vec2 a=texture2D(diveNoise,w*.71+twist*.19+vec2(.006,.009)*diveTime).bg;
        vec2 b=texture2D(diveNoise,w*.87-twist*.13-vec2(.007,.013)*diveTime).bg;
        float shine=pow(max(0.,1.-abs(a.x-b.x)*3.6),4.)*.62+pow(max(0.,1.-abs(a.y-b.y)*5.4),3.)*.38;
        vec3 tint=exp(-vec3(.029,.009,.004)*max(depth-2.,0.)-vec3(.044,.008,.003)*range);
        vec3 lit=gl_FragColor.rgb*tint*(1.04+(.92*shine-.08)*exp(-.05*depth));
        vec3 look=normalize(mat3(viewMatrix)*path);
        float power=torch*smoothstep(.825,.985,-look.z)/(1.+range*range*.055);
        // Automatic exposure reduces the hotspot for subjects within arm's reach.
        power*=mix(.23,1.,smoothstep(.91,2.83,range));
        // Underwater fill and a warm lamp hotspot with wide, dim spill.
        lit*=1.09;
        lit+=power*(1.+.58*smoothstep(.97,.999,-look.z))*gl_FragColor.rgb*vec3(1.22,.98,.79);
        gl_FragColor.rgb=mix(diveWater(normalize(path)),lit,transmission);
        }
      `,
      );
  };
}

export function createWater(scene, site, renderer) {
  const random = generator(333);
  const theta =
    (site.heading * Math.PI) / 180 +
    [-0.95, 0.68, 1.3, 0.7, -1.18, 0.26, -0.54, 0.4, -1.6, 0.77][
      site.index % 10
    ];
  const sun = new T.Vector3(
    Math.sin(theta) * 0.68,
    0.83,
    -Math.cos(theta) * 0.68,
  ).normalize();
  scene.fog = new T.FogExp2(0x006e92, site.fog);
  scene.add(new T.HemisphereLight(0xe5fcff, 0x527481, 1.43));
  const direct = new T.DirectionalLight(0xfffae9, 2.65);
  direct.position.copy(sun);
  direct.castShadow = true;
  const shadow = direct.shadow;
  shadow.mapSize.set(1536, 1536);
  Object.assign(shadow.camera, {
    left: -22,
    right: 22,
    top: 22,
    bottom: -22,
    near: 0.5,
    far: 105,
  });
  shadow.camera.updateProjectionMatrix();
  shadow.normalBias = 0.032;
  shadow.bias = -0.00028;
  scene.add(direct, direct.target);
  const uniforms = {
    flow: { value: new T.Vector3() },
    lagoon: { value: new T.Vector3() },
    irradiance: { value: 1 },
    torch: { value: 0 },
    diveTime: { value: 0 },
    diveNoise: { value: noiseMap(random) },
    diveSun: { value: sun },
  };
  uniforms.airPass = { value: 0 };
  scene.getObjectByName("Dive boat")?.traverse((o) => {
    if (o.material && !o.material.transparent) o.material.fog = true;
  });
  const surface = createSurface(scene, uniforms, renderer);
  const mats = new Set();
  scene.traverse((o) => {
    if (o.isMesh) {
      o.receiveShadow = true;
      o.castShadow = !o.isInstancedMesh || !o.name || o.userData.megafauna;
    }
    if (o.material)
      for (const m of [].concat(o.material)) if (m.fog) mats.add(m);
  });
  for (const m of mats) underwater(m, uniforms);
  const sky = new T.Mesh(
    new T.SphereGeometry(610, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader: `varying vec3 ray;
      void main(){ ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader:
        waterFunctions +
        atmosphere +
        `
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        vec3 rgb=diveWater(d);
        if(d.y>.015){
          vec2 w=(cameraPosition.xz+d.xz*(-cameraPosition.y+.5)/d.y)*.045;
          vec2 uv=w*vec2(.52,1.34);
          vec2 twist=texture2D(diveNoise,.32*w+vec2(.002,-.011)*diveTime).gb;
          vec2 a=texture2D(diveNoise,uv+twist*.24+vec2(.008,.009)*diveTime).bg;
          vec2 b=texture2D(diveNoise,uv*2.03-twist*.1-vec2(.012,.013)*diveTime).bg;
          float fresnel=pow(max(dot(d,diveSun),0.),6.);
          float waves=(a.x+b.x+a.y+b.y)*.25;
          float reflectance=smoothstep(.37,.82,waves+fresnel*.26);
          vec3 waterline=mix(rgb*.64,vec3(.81,1.,.97),reflectance);
          rgb=mix(rgb,waterline,smoothstep(.06,.53,d.y)*exp(.042*cameraPosition.y));
          rgb+=vec3(.75,.9,.78)*pow(max(dot(d,diveSun),0.),60.)*exp(.05*cameraPosition.y);
        }
        if(cameraPosition.y>0.){
          rgb=daylight(d);
          float angle=atan(d.x,d.z);
          vec2 coast=vec2(sin(angle),cos(angle))*.62+${(site.index * 0.117).toFixed(3)};
          float hills=texture2D(diveNoise,coast*.35).b*.73+texture2D(diveNoise,coast).g*.27;
          float ridge=max(0.,hills-.4)*${[0, 2, 4, 5, 6, 7, 9, 10, 12, 26].includes(site.index) ? ".085" : ".35"};
          if(d.y<ridge && ridge>.003 && ${[38, 39].includes(site.index) ? "false" : "true"}){
            vec3 land=mix(vec3(.21,.39,.38),vec3(.53,.69,.72),.35+.43*hills);
            rgb=mix(land,rgb,smoothstep(ridge-.002,ridge,d.y));
          }
          if(d.y<0.)rgb=vec3(.29,.56,.68);
        }
        gl_FragColor=vec4(rgb,1.);
      }`,
    }),
  );
  sky.renderOrder = -5;
  scene.add(sky);

  const dust = new T.BufferGeometry();
  dust.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Float32Array.from({ length: 7400 * 3 }, () => random() * 32),
      3,
    ),
  );
  const specks = new T.Points(
    dust,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float diveTime;
      uniform float torch;
      uniform vec3 flow;
      varying float alpha;
      void main(){
        vec3 p=position+flow+vec3(.012*diveTime+.13*sin(position.y+diveTime),.017*diveTime,.012*diveTime);
        vec3 local=mod(p-cameraPosition,32.)-16.;
        vec4 mv=viewMatrix*vec4(local+cameraPosition,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(21./-mv.z,1.,6.);
        alpha=.49*(1.-smoothstep(1.,14.,length(local)))*smoothstep(.2,.7,-mv.z)*(.75+.25*sin(position.z*47.+diveTime));
        alpha*=1.+torch*smoothstep(.91,.986,-normalize(mv.xyz).z)*1.32;
      }`,
      fragmentShader: `varying float alpha;
      void main(){gl_FragColor=vec4(.69,.96,1.,alpha*(1.-smoothstep(0.,.5,length(gl_PointCoord-.5))));}`,
    }),
  );
  specks.frustumCulled = false;
  scene.add(specks);
  const tint = new T.Color();
  const fill = scene.children.find((o) => o.isHemisphereLight);
  const wreck = [9, 10, 11, 40].includes(site.index);
  return (t, camera, light, settings, drift) => {
    const top = camera.position.y > 0;
    scene.fog.density = 1 / settings.visibility;
    uniforms.flow.value.copy(drift);
    uniforms.lagoon.value.fromArray(
      tint.setHex(settings.color, T.LinearSRGBColorSpace).toArray(),
    );
    uniforms.irradiance.value = Math.sqrt(settings.sun / 88);
    direct.intensity = top ? 2.6 : settings.sun * 0.031;
    fill.intensity = top ? 1.77 : (wreck ? 0.69 : 0.4) + settings.sun * 0.012;
    specks.visible = !top;
    dust.setDrawRange(0, Math.floor(settings.particles * 74));

    uniforms.torch.value = light ? 1 : 0;
    direct.target.position.copy(camera.position);
    direct.position.copy(camera.position).addScaledVector(sun, 65);
    sky.position.copy(camera.position);
    uniforms.diveTime.value = t;
    surface(camera);
  };
}

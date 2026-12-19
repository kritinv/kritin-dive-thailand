import { approach } from "../sites/approach.js";
import * as T from "three";

// Shared sky model for direct views, refraction and reflection. The two
// cloud layers travel at different speeds and cast shadows on one another.
export const atmosphere = `
float bank(vec2 p){
  return .54*texture2D(diveNoise,p).b+.27*texture2D(diveNoise,p*2.31).g+
    .13*texture2D(diveNoise,p*5.73).g+.06*texture2D(diveNoise,p*13.54).g;
}
vec3 daylight(vec3 d){
  float y=max(d.y,0.);
  float sun=max(0.,dot(d,diveSun));
  vec3 c=mix(vec3(.82,.918,.98),vec3(.058,.37,.705),pow(y,.42));
  vec2 u=d.xz/(y+.076)*.085+vec2(.00073,-.00029)*diveTime;
  float haze=texture2D(diveNoise,u*vec2(1.,2.47)*.61).g;
  c+=.09*smoothstep(.55,.73,haze)*vec3(.91,.93,1.);
  float base=bank(u*.77+haze*.046);
  float clouds=smoothstep(.485,.631,base)*smoothstep(.015,.092,y);
  float light=clamp(.77+2.74*(base-bank(u*.77+haze*.046+diveSun.xz*.015)),0.,1.);
  c=mix(c,mix(vec3(.61,.719,.826),vec3(1.,.996,.969),light),clouds);
  c+=vec3(1.,.896,.684)*(.24*pow(sun,12.)+.67*pow(sun,450.)+smoothstep(.99982,.99991,sun));
  return c;
}
`;

// The first layer contains the boat and coast. The main camera also sees
// the submerged scene. A second camera samples the reflection above water
// or the cone of light entering the sea when the viewer is submerged.
export function createSurface(scene, uniforms, renderer) {
  const capture = new T.WebGLRenderTarget(768, 432, { depthBuffer: true });
  const lens = new T.PerspectiveCamera(80, 1, 0.075, 750);
  lens.layers.set(1);
  const boat = scene.getObjectByName("Dive boat");
  const land = scene.userData.coast;
  for (const object of [
    land,
    boat,
    ...scene.children.filter((child) => child.isLight),
  ]) {
    object?.traverse((child) => child.layers.enable(1));
  }
  const matrix = new T.Matrix4();
  const seaUniforms = {
    ...uniforms,
    reflection: { value: capture.texture },
    reflectionMatrix: { value: matrix },
    sampleSurface: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    uniforms: seaUniforms,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: true,
    forceSinglePass: true,
    vertexShader: `
      uniform float diveTime;
      varying vec3 surface;
      void main(){
        surface=(modelMatrix*vec4(position,1.)).xyz;
        vec2 p=surface.xz;
        float t=diveTime;
        float h=.065*sin(dot(p,vec2(.57,.81))-t*1.59)+.04*sin(dot(p,vec2(-1.12,.68))-t*1.86)
          +.022*sin(dot(p,vec2(1.63,2.15))-t*2.41)+.013*sin(dot(p,vec2(-3.47,.32))+t*3.37);
        float dist=length(p-cameraPosition.xz);
        surface.y+=h*(1.-smoothstep(25.,98.,dist))*smoothstep(.02,.215,abs(cameraPosition.y));
        gl_Position=projectionMatrix*viewMatrix*vec4(surface,1.);
      }`,
    fragmentShader: `
      varying vec3 surface;
      uniform mat4 reflectionMatrix;
      uniform sampler2D reflection;
      uniform float sampleSurface;
      uniform float diveTime;
      uniform vec3 diveSun;
      uniform vec3 lagoon;
      uniform sampler2D diveNoise;
      ${atmosphere}
      vec4 projected(vec3 p,vec2 delta){
        vec4 clip=reflectionMatrix*vec4(p,1.);
        vec2 uv=.5+.5*clip.xy/max(.0001,clip.w)+delta;
        float fade=smoothstep(0.,.043,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
        vec4 image=texture2D(reflection,clamp(uv,0.,1.));
        return vec4(pow(image.rgb,vec3(.455)),image.a*fade*sampleSurface);
      }
      void main(){
        vec3 ray=normalize(surface-cameraPosition);
        float dist=length(surface-cameraPosition);
        vec2 p=surface.xz;
        float t=diveTime;
        vec2 curl=texture2D(diveNoise,p*.006+vec2(.005,-.003)*t).gb-.5;
        vec2 sh=texture2D(diveNoise,p*vec2(.021,.034)+curl*.16+t*.007).gb-.5;
        vec2 fine=texture2D(diveNoise,p*vec2(.082,.123)+curl*.24-vec2(.026,.011)*t).gb-.5;
        float n=(1.-smoothstep(10.,85.,dist));
        vec2 slope=.26*curl+.264*sh+.21*fine;
        slope-=(vec2(.037,.053)*cos(dot(p,vec2(.57,.81))-t*1.59+curl.y*1.53)
          +vec2(-.045,.027)*cos(dot(p,vec2(-1.12,.68))-t*1.86+sh.x*1.4)
          +vec2(.036,.047)*cos(dot(p,vec2(1.63,2.15))-t*2.41+curl.x*2.3))*n;
        slope+=vec2(.046,-.005)*cos(dot(p,vec2(-3.47,.32))+t*3.37+sh.y)*n;
        slope*=.36+.64*n;
        vec3 normal=normalize(vec3(slope.x,1.,slope.y));
        vec3 reflected=reflect(ray,normal);
        if(cameraPosition.y<0.){
          // Beyond Snell's window the interface is a mirror. Within it the
          // sky and deck are broken into facets by the small surface waves.
          vec3 transmitted=refract(ray,-normal,1.333);
          float window=smoothstep(.01,.19,transmitted.y);
          vec3 inside=lagoon*vec3(.7,.81,.87)*(.56+.47*max(0.,ray.y)+.22*curl.y);
          inside+=vec3(.18,.20,.17)*smoothstep(.3,.82,reflected.y+.72*sh.x);
          vec3 above=daylight(transmitted);
          if(window>0. && sampleSurface>.1){
            vec4 sampleAir=projected(surface+transmitted*6.,vec2(.004)*fine);
            above=mix(above,sampleAir.rgb,.87*sampleAir.a);
          }
          vec3 transmission=above*vec3(.81,1.,1.);
          vec3 rgb=mix(inside,transmission,window*.97);
          float fog=exp(-dist*.044);
          rgb=mix(lagoon*.8,rgb,fog);
          gl_FragColor=vec4(rgb,1.-smoothstep(16.,43.,dist));
        }else{
          float cosine=clamp(dot(-ray,normal),0.,1.);
          float f=.021+.979*pow(1.-cosine,5.);
          vec3 sky=daylight(vec3(reflected.x,abs(reflected.y),reflected.z));
          vec2 bend=vec2(dot(slope,vec2(ray.z,-ray.x)),dot(slope,ray.xz));
          vec4 mirror=projected(vec3(p.x,0.,p.y),bend*vec2(.28,.56)*(.5+.5*n));
          sky=mix(sky,mirror.rgb,mirror.a*.97);
          float stripes=clamp(.53+.44*curl.y+.21*sh.y+.045*normal.z,0.,1.);
          vec3 deep=mix(vec3(.003,.125,.228),vec3(.017,.53,.585),stripes*.69);
          deep=mix(deep,lagoon*.47,.31);
          vec3 rgb=mix(deep,sky,.055+.89*f);
          float sun=max(0.,dot(reflected,diveSun));
          rgb+=vec3(1.,.965,.84)*(1.43*pow(sun,720.)+.138*pow(sun,33.));
          float intoSea=1.-smoothstep(2.,16.,dist);
          gl_FragColor=vec4(rgb,1.-.49*intoSea*(1.-f)*smoothstep(.09,.8,cosine));
        }
      }`,
  });
  // Concentrate vertices around a swimmer's eye and spread them out offshore.
  const plane = new T.PlaneGeometry(2, 2, 256, 256).rotateX(-Math.PI / 2);
  const vertices = plane.attributes.position;
  const spacing = (x) => x * (21 + Math.abs(x) * Math.abs(x) * 463);
  for (let i = 0; i < vertices.count; i++)
    vertices.setXYZ(i, spacing(vertices.getX(i)), 0, spacing(vertices.getZ(i)));
  const waterline = new T.Mesh(plane, material);
  waterline.renderOrder = 1;
  waterline.frustumCulled = false;
  scene.add(waterline);
  material.addEventListener("dispose", () => capture.dispose());
  const direction = new T.Vector3(),
    target = new T.Vector3(),
    oldColor = new T.Color();
  return (camera) => {
    const eye = camera.position,
      top = eye.y > 0;
    waterline.position.set(eye.x, 0, eye.z);
    waterline.visible = eye.y > -33;
    camera.getWorldDirection(direction);
    const enabled =
      renderer &&
      (top ||
        (eye.y > -19 &&
          direction.y > -0.18 &&
          (eye.y > -4 || direction.y > 0.04)));
    seaUniforms.sampleSurface.value = enabled ? 1 : 0;
    if (!enabled) return;
    lens.position.copy(eye);
    if (top) {
      lens.aspect = camera.aspect;
      lens.fov = camera.fov + 9;
      lens.position.y = -eye.y;
      direction.y *= -1;
      lens.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
      lens.up.y *= -1;
    } else {
      lens.position.y *= 1.28;
      lens.fov = 146;
      lens.aspect = 1;
      lens.up.set(0, 0, -1);
      direction.set(0, 1, 0);
    }
    lens.lookAt(target.copy(lens.position).add(direction));
    lens.updateProjectionMatrix();
    lens.updateMatrixWorld();
    matrix.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse);
    const oldTarget = renderer.getRenderTarget();
    const shadows = renderer.shadowMap.autoUpdate;
    const alpha = renderer.getClearAlpha();
    renderer.getClearColor(oldColor);
    renderer.setClearColor(0, 0);
    renderer.shadowMap.autoUpdate = false;
    uniforms.airPass.value = 1;
    if (land) land.visible = true;
    renderer.setRenderTarget(capture);
    renderer.render(scene, lens);
    renderer.setRenderTarget(oldTarget);
    if (land) land.visible = top;
    uniforms.airPass.value = 0;
    renderer.shadowMap.autoUpdate = shadows;
    renderer.setClearColor(oldColor, alpha);
  };
}
// Pick a mooring with a clear keel and a clear approach from the stern.
export function mooring(site, floor, collide) {
  const [sx, sz] = approach(site);
  const v = new T.Vector3();
  for (let distance = 0; distance < site.radius; distance += 5) {
    for (let i = 0; i < (distance ? 16 : 1); i++) {
      const x = sx + 1.98 + Math.sin((i * Math.PI) / 8) * distance,
        z = sz - 15.5 - Math.cos((i * Math.PI) / 8) * distance;
      if (
        Math.hypot(x, z) > site.radius - 13 ||
        Math.hypot(x + 5, z + 17) > site.radius - 2
      )
        continue;
      let ok = true;
      for (let a = -10; a <= 10 && ok; a += 2)
        for (let b = -11; b <= 18; b += 2) {
          if (floor(x + a, z + b) > -4) {
            ok = false;
            break;
          }
          v.set(x + a, -0.45, z + b);
          collide(v);
          if (
            v.distanceToSquared(new T.Vector3(x + a, -0.45, z + b)) > 0.0001
          ) {
            ok = false;
            break;
          }
        }
      if (ok) return [x, z];
    }
  }
  return [site.spawn[0], site.spawn[2] - 15];
}

export function harbor(site, floor) {
  const z = -site.radius - 38;
  for (let i = 0; i < 22; i++) {
    const x = i % 2 ? -(i + 1) * 5 : i * 5;
    let clear = true;
    for (let a = -12; a <= 12 && clear; a += 2)
      for (let b = -12; b <= 40; b += 2) {
        if (floor(x + a, z + b) > -3.8) {
          clear = false;
          break;
        }
      }
    if (clear) return [x, z];
  }
  return [0, z];
}

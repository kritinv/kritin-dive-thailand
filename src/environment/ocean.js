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
  vec2 u=d.xz/(y+.145)*.126+vec2(.00073,-.00029)*diveTime;
  float haze=texture2D(diveNoise,u*vec2(1.,2.47)*.61).g;
  c+=.09*smoothstep(.55,.73,haze)*vec3(.91,.93,1.);
  vec2 cloudUV=u*.77+haze*.017;
  float base=bank(cloudUV);
  float clouds=smoothstep(.505,.655,base)*smoothstep(.016,.105,y);
  if(diveNight>.5){
    // Stereographic sky coordinates stay fixed when the diver looks
    // around. Fade subpixel stars out of choppy reflections.
    vec2 star=d.xz*(226./(1.+y));
    vec2 bin=floor(star);
    vec3 p=fract(bin.xyx*vec3(.1031,.103,.0973));
    p+=dot(p,p.yzx+33.33);
    vec2 seed=fract((p.xx+p.yz)*p.zy);
    vec2 offset=fract(star)-.22-.56*seed;
    float spark=smoothstep(.957,1.,seed.x)*exp(-dot(offset,offset)*96.);
    float hazeGlow=pow(1.-min(1.,y),5.);
    vec3 dusk=mix(vec3(.018,.035,.083),vec3(.136,.205,.283),hazeGlow);
    float arc=length(d-diveSun);
    float moon=1.-smoothstep(.009,.0115,arc);
    float aureole=.23*exp(-arc*6.)+.35*exp(-arc*50.);
    dusk+=vec3(.7,.86,1.)*(aureole+.84*moon);
    dusk+=vec3(.65,.84,1.)*spark*smoothstep(.08,.46,y);
    vec3 vapor=vec3(.056,.09,.139)*(.75+base*.7)+vec3(.53,.71,.85)*aureole;
    return mix(dusk,vapor,clouds*.82);
  }
  float light=clamp(.79+2.27*(base-bank(cloudUV+diveSun.xz*.018)),0.,1.);
  c=mix(c,mix(vec3(.58,.681,.791),vec3(1.,.996,.969),light),clouds);
  c+=vec3(1.,.896,.684)*(.24*pow(sun,12.)+.67*pow(sun,450.)+smoothstep(.99982,.99991,sun));
  return c;
}
`;

// xyz is surface normal slope and height. A shared analytic derivative
// keeps reflected highlights on each moving crest. The same waves run on
// both sides of the interface while the eye crosses it.
const swell = `
uniform float diveTime;
uniform vec3 impacts[4];
uniform vec4 vessel;
uniform float headway;
uniform vec3 flow;
vec3 oceanWaves(vec2 p,float dist,out float spindrift,out float wash){
  float t=diveTime;
  vec2 water=p-flow.xz;
  vec4 a=vec4(dot(water,vec2(.57,.81)),dot(water,vec2(-1.12,.68)),
              dot(water,vec2(1.63,2.15)),dot(water,vec2(-3.47,.32)))-
         t*vec4(1.79,2.26,3.48,-3.97);
  vec4 amplitudes=vec4(.082,.043,.021,.011);
  vec4 c=-cos(a)*amplitudes;
  vec3 result=vec3(dot(c,vec4(.57,-1.12,1.63,-3.47)),dot(c,vec4(.81,.68,2.15,.32)),
                   dot(sin(a),amplitudes));
  result*=1.-smoothstep(22.,93.,dist);
  spindrift=0.;
  wash=0.;
  // A short packet of concentric gravity waves follows each water entry.
  for(int i=0;i<4;i++){
    float age=t-impacts[i].z;
    if(age>=0. && age<4.){
      vec2 dp=p-impacts[i].xy;
      float r=length(dp);
      float edge=r-.27-1.38*age;
      float packet=exp(-3.45*edge*edge-.88*age);
      float phase=edge*9.6-age*1.17;
      result.z+=.072*packet*sin(phase);
      result.xy+=dp/max(.04,r)*packet*(.496*edge*sin(phase)-.691*cos(phase));
      spindrift+=exp(-age*1.31)*(1.-smoothstep(-.4,.19,edge));
    }
  }
  if(abs(headway)>.025){
    vec2 local=mat2(vessel.w,-vessel.z,vessel.z,vessel.w)*(p-vessel.xy);
    float way=sign(headway);
    float aft=local.y*way;
    float wing=abs(local.x)-1.05-.28*(aft+7.);
    float stern=smoothstep(7.,10.,aft)*(1.-smoothstep(12.,34.,aft));
    float crest=abs(headway)*smoothstep(-9.,-4.,aft)*(1.-smoothstep(3.,23.,aft))*exp(-.67*wing*wing);
    float angle=wing*4.-t*.9;
    result.z+=crest*.116*cos(angle);
    result.xy+=vec2(sign(local.x)*vessel.w+.28*vessel.z*way,
                    sign(local.x)*vessel.z-.28*vessel.w*way)*crest*(.46*sin(angle)+.156*wing*cos(angle));
    wash=stern*max(headway,0.)*(1.-smoothstep(.2,2.27+.075*max(aft,0.),abs(local.x)));
    if(headway<0.)wash=-headway*exp(-.18*(local.y-8.)*(local.y-8.))*(1.-smoothstep(1.2,3.8,abs(local.x)));
    spindrift+=crest*.69;
  }
  result.z*=smoothstep(.02,.25,abs(cameraPosition.y));
  return result;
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
    submerged: { value: null },
    seaDepth: { value: null },
    viewport: { value: new T.Vector2() },
    planes: { value: new T.Vector2() },
    eyeProjection: { value: new T.Matrix4() },
  };
  const material = new T.ShaderMaterial({
    uniforms: seaUniforms,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: true,
    forceSinglePass: true,
    vertexShader: `
      ${swell}
      varying vec3 surface;
      void main(){
        surface=(modelMatrix*vec4(position,1.)).xyz;
        vec2 p=surface.xz;
        float dist=length(p-cameraPosition.xz);
        float foam,wash;
        surface.y+=oceanWaves(p,dist,foam,wash).z;
        gl_Position=projectionMatrix*viewMatrix*vec4(surface,1.);
      }`,
    fragmentShader: `
      varying vec3 surface;
      uniform mat4 reflectionMatrix;
      uniform sampler2D reflection;
      uniform float sampleSurface;
      uniform sampler2D submerged;
      uniform highp sampler2D seaDepth;
      uniform vec2 viewport,planes;
      uniform mat4 eyeProjection;
      ${swell}
      uniform vec3 diveSun;
      uniform vec3 underwaterSun;
      uniform sampler2D ripples;
      uniform float clarity;
      uniform float irradiance;
      uniform float diveNight;
      uniform vec3 lagoon;
      uniform sampler2D diveNoise;
      ${atmosphere}
      vec4 projected(vec3 p,vec2 delta){
        vec4 clip=reflectionMatrix*vec4(p,1.);
        vec2 uv=.5+.5*clip.xy/max(.0001,clip.w)+delta;
        float fade=smoothstep(0.,.043,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
        vec4 image=texture2D(reflection,clamp(uv,0.,1.));
        return vec4(image.rgb,image.a*fade*sampleSurface);
      }
      float sceneDepth(vec2 uv){
        float d=texture2D(seaDepth,uv).r;
        return planes.x*planes.y/(planes.x+(1.-d)*(planes.y-planes.x));
      }
      // Refract into the resolved scene through the moving normal. Use a
      // continuous sampling surface to avoid duplicating a fish where its
      // outline meets a much deeper reef. Scene depth controls absorption.
      vec4 underwaterView(vec3 ray,vec3 normal){
        vec3 through=refract(ray,normal,.7502);
        vec4 start=eyeProjection*vec4(surface,1.);
        vec4 stepRay=eyeProjection*vec4(through,0.);
        vec4 probe=start+clamp(.31+.29*start.w,.39,2.8)*stepRay;
        vec2 uv=.5+.5*probe.xy/max(.001,probe.w);
        float inset=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
        float lengthInSea=(sceneDepth(uv)-start.w)/max(.05,stepRay.w);
        float valid=smoothstep(0.,.04,inset)*smoothstep(.015,.16,lengthInSea);
        float transmission=valid*exp(-max(lengthInSea,.0)*(.138+3.5/clarity));
        return vec4(texture2D(submerged,uv).rgb*vec3(.73,.97,1.),transmission);
      }
      void main(){
        vec3 ray=normalize(surface-cameraPosition);
        float dist=length(surface-cameraPosition);
        vec2 p=surface.xz;
        float t=diveTime;
        float spray,wash;
        vec3 swellSlope=oceanWaves(p,dist,spray,wash);
        vec2 curl=texture2D(diveNoise,(p-flow.xz)*.012+vec2(.002,-.003)*t).gb-.5;
        vec2 u=p-flow.xz+curl*.35;
        mat2 rotation=mat2(.6,.8,-.8,.6);
        vec4 crossSea=texture2D(ripples,u*.091-vec2(.089,.028)*t)-.5;
        vec4 chop=texture2D(ripples,(u*rotation)*.221-vec2(.125,.033)*t)-.5;
        vec4 fine=texture2D(ripples,rotation*u*.736-vec2(.213,.049)*t)-.5;
        float n=1.-smoothstep(6.,58.,dist);
        vec2 small=crossSea.xy*.37+(rotation*chop.xy)*.27+(fine.xy*rotation)*.17;
        vec2 slope=swellSlope.xy+small*(.67+.33*n+.67*wash);
        float fizz=chop.b+fine.b*.5+fine.a*.37;
        float foam=smoothstep(.12,.88,(wash*.61+spray)*(.95+fizz*1.16));
        vec3 normal=normalize(vec3(slope.x,1.,slope.y));
        vec3 reflected=reflect(ray,normal);
        if(cameraPosition.y<0.){
          // Beyond Snell's window the interface is a mirror. Within it the
          // sky and deck are broken into facets by the small surface waves.
          vec3 transmitted=refract(ray,-normal,1.333);
          float incidence=clamp(dot(ray,normal),0.,1.);
          float air=clamp(dot(transmitted,normal),0.,1.);
          // Unpolarized Fresnel transmission falls rapidly at the critical angle.
          vec2 f1=vec2(1.333,1.)*incidence, f2=vec2(1.,1.333)*air;
          vec2 ratio=(f1-f2)/max(f1+f2,vec2(.0001));
          float window=air>0.?1.-.5*dot(ratio,ratio):0.;
          float grazing=smoothstep(-.74,-.03,reflected.y);
          vec3 inside=lagoon*mix(vec3(.22,.41,.42),vec3(.85,1.1,.93),grazing);
          inside+=vec3(.05,.13,.085)*smoothstep(-.86,-.27,reflected.y+curl.y*.27);
          inside+=vec3(.22,.37,.31)*pow(max(0.,dot(reflected,underwaterSun)),9.);
          inside*=mix(1.,.077,diveNight);
          vec3 above=inside;
          if(window>0.){
            above=daylight(transmitted);
            if(sampleSurface>.1){
              vec4 sampleAir=projected(surface+transmitted*5.,vec2(0.));
              above=mix(above,sampleAir.rgb,sampleAir.a);
            }
          }
          vec3 transmission=above*vec3(.93,1.,1.);
          vec3 rgb=mix(inside,transmission,window);
          rgb=mix(rgb,vec3(.78,.96,1.)*mix(1.,.16,diveNight),foam*.86);
          float fog=exp(-dist*(.018+.22/clarity));
          gl_FragColor=vec4(rgb*irradiance,fog*(1.-smoothstep(18.,44.,dist)));
        }else{
          float cosine=clamp(dot(-ray,normal),0.,1.);
          float f=.021+.979*pow(1.-cosine,5.);
          vec3 sky=daylight(vec3(reflected.x,abs(reflected.y),reflected.z));
          vec2 bend=vec2(dot(slope,vec2(ray.z,-ray.x)),dot(slope,ray.xz));
          vec4 mirror=projected(vec3(p.x,0.,p.y),bend*vec2(.25,.46)*(.58+.42*n));
          sky=mix(sky,mirror.rgb,mirror.a*.97);
          float scatter=.34+.28*cosine+.27*curl.y+.12*crossSea.b;
          vec3 deep=mix(vec3(.006,.115,.156),lagoon*vec3(.29,.84,.57),scatter);
          deep+=vec3(.007,.092,.063)*scatter;
          deep+=vec3(.031,.27,.21)*wash*(.77+fizz);
          if(diveNight>.5){
            vec2 rel=p-vessel.xy;
            vec2 aft=vec2(-vessel.z,vessel.w);
            float stern=length(rel-aft*10.8);
            deep=deep*vec3(.06,.13,.21)+vec3(.04,.26,.24)*exp(-.37*stern)*(.8+.25*curl.y);
          }
          float exposure=.54+.46*irradiance;
          float intoSea=(1.-smoothstep(4.,24.,dist))*smoothstep(.16,.82,cosine)*(1.-foam);
          float alpha=1.;
          if(viewport.x>0.){
            if(intoSea>.001){
              vec4 wet=underwaterView(ray,normal);
              deep=mix(deep,wet.rgb,wet.a*intoSea*.83);
            }
          }else{
            // Direct-to-screen performance mode has no depth texture.
            alpha-=.19*intoSea*(1.-f)*clamp(clarity/22.,.3,1.);
          }
          vec3 rgb=sqrt(mix(deep*deep,sky*sky,f))*exposure;
          // Keep bright sun glints resolvable as wave facets shrink below
          // one pixel. A real reflected boat blocks the sun at the same UV.
          float rough=.001+.17*min(.09,dot(fwidth(normal),fwidth(normal)));
          float sun=clamp(dot(reflected,diveSun),0.,1.);
          float glint=exp((sun-1.)/rough)*.0039/rough;
          rgb+=mix(vec3(1.,.965,.84),vec3(.18,.27,.38),diveNight)*(glint+.117*pow(sun,35.))*(1.-mirror.a);
          rgb=mix(rgb,vec3(.818,.947,.976)*exposure*mix(1.,.19,diveNight),foam*.93);
          gl_FragColor=vec4(rgb,alpha);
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
  waterline.name = "Ocean surface";
  waterline.renderOrder = 1;
  waterline.frustumCulled = false;
  scene.add(waterline);
  // In the air, reuse the colour and depth textures that the optics pass
  // already captured. Only the surface and airborne spray need a late draw.
  const spray = scene.getObjectByName("Propeller wash and entry spray");
  scene.userData.surfaceLayer = (separate, camera, frame) => {
    const layer = separate ? 2 : 0;
    waterline.layers.set(layer);
    spray?.layers.set(layer);
    seaUniforms.submerged.value = frame?.texture ?? null;
    seaUniforms.seaDepth.value = frame?.depthTexture ?? null;
    seaUniforms.viewport.value.set(frame?.width ?? 0, frame?.height ?? 0);
    if (frame) {
      seaUniforms.planes.value.set(camera.near, camera.far);
      seaUniforms.eyeProjection.value.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      );
    }
  };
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

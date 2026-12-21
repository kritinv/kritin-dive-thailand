import { distantCoast, distantCoastShader } from "./horizon.js";
import { causticMap } from "./caustics.js";
import { createSurface, atmosphere } from "./ocean.js";
import * as T from "three";
import { generator } from "./terrain.js";
import { bakeSunShade, sunShadeShader } from "./sun-shade.js";

// Sample the derivatives of a periodic wind wave spectrum once. Integer
// frequencies tile exactly. Mipmaps then average unresolved ripples toward
// a flat normal instead of turning them into distant, flickering highlights.
let rippleData;
function rippleMap() {
  const n = 256;
  if (!rippleData) {
    const random = generator(5308);
    const slopes = new Float32Array(n * n * 3);
    const cosine = Float32Array.from({ length: n }, (_, i) =>
      Math.cos((i * Math.PI * 2) / n),
    );
    let power = 0;
    for (let wave = 0; wave < 96; wave++) {
      const bearing = 0.48 + (random() + random() - 1) * 1.84;
      const f = 4 * 12 ** random();
      const kx = Math.round(f * Math.cos(bearing)),
        kz = Math.round(f * Math.sin(bearing));
      const phase = (random() * n) | 0;
      const amplitude = 0.55 + random() * 0.45;
      power += amplitude * amplitude * 0.5;
      const dx = (amplitude * kx) / f,
        dz = (amplitude * kz) / f;
      for (let j = 0, i = 0; j < n; j++) {
        let step = phase + j * kz;
        for (let x = 0; x < n; x++, step += kx) {
          const c = cosine[step & 255];
          slopes[i++] += dx * c;
          slopes[i++] += dz * c;
          slopes[i++] += amplitude * cosine[(step + 64) & 255];
        }
      }
    }
    const bytes = new Uint8ClampedArray(n * n * 4);
    const scale = 51 / Math.sqrt(power);
    for (let i = 0; i < n * n; i++) {
      for (let j = 0; j < 3; j++)
        bytes[i * 4 + j] = 127.5 + slopes[i * 3 + j] * scale;
      bytes[i * 4 + 3] = random() * 255;
    }
    rippleData = new Uint8Array(bytes.buffer);
  }
  const map = new T.DataTexture(rippleData, n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

// The boat already emits spray for each giant stride. Preserve the particle
// emitter and pass the same world-space impacts to the moving interface.
function surfaceMotion(scene, site, uniforms) {
  const boat = scene.getObjectByName("Dive boat");
  const vessel = new T.Vector4(1e4, 1e4, 0, 1);
  const impacts = Array.from({ length: 4 }, () => new T.Vector3(0, 0, -100));
  let slot = 0,
    lastTime = -1;
  const splash = scene.userData.splash;
  if (splash)
    scene.userData.splash = (x, z) => {
      splash(x, z);
      impacts[slot].set(x, z, uniforms.diveTime.value);
      slot = (slot + 1) % impacts.length;
    };
  Object.assign(uniforms, {
    vessel: { value: vessel },
    headway: { value: 0 },
    impacts: { value: impacts },
    ripples: { value: rippleMap() },
    clarity: { value: 16 },
  });
  return (t, settings) => {
    uniforms.clarity.value = settings.visibility;
    if (!boat) return;
    const { x, z } = boat.position;
    const yaw = site.boatHeading ?? 0;
    const dt = t - lastTime;
    const displacement = Math.hypot(x - vessel.x, z - vessel.y);
    if (lastTime < 0 || dt < 0 || displacement > 4) uniforms.headway.value = 0;
    else if (dt > 0) {
      const forward =
        (x - vessel.x) * Math.sin(yaw) - (z - vessel.y) * Math.cos(yaw);
      uniforms.headway.value = T.MathUtils.damp(
        uniforms.headway.value,
        T.MathUtils.clamp(forward / (dt * 7), -1, 1),
        4,
        dt,
      );
    }
    vessel.set(x, z, Math.sin(yaw), Math.cos(yaw));
    lastTime = t;
  };
}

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
uniform sampler2D caustics;
uniform float diveTime;
uniform vec3 diveSun;
uniform vec3 underwaterSun;
uniform vec4 vessel;
uniform float clarity;
uniform float torch;
uniform vec3 lampLens;
uniform vec3 beamAxis;
uniform float trail;
uniform float caveShade;
uniform float airPass;
uniform vec3 lagoon;
uniform vec3 attenuation;
uniform float irradiance;
uniform float diveNight;
// Water scattered along the line of sight. The torch illuminates
// suspended particles even if the first opaque hit is the distant sky.
vec3 nightScatter(vec3 dir, float distanceToHit) {
  float alignment=dot(dir,beamAxis);
  float cone=smoothstep(.865,.999,alignment);
  float fog=clamp(17./clarity,.55,1.9);
  float path=1.-exp(-.19*distanceToHit);
  return vec3(.053,.085,.097)*cone*path*torch*fog*(1.-trail);
}
vec3 diveWater(vec3 dir){
  if(diveNight>.5){
    float moon=pow(max(0.,dot(dir,underwaterSun)),18.);
    vec3 band=mix(vec3(.003,.009,.019),lagoon*vec3(.06,.105,.129),smoothstep(-.78,1.,dir.y));
    return (band+vec3(.031,.061,.078)*moon)*exp(min(0.,cameraPosition.y)*.038);
  }
  float day=exp(min(0.,cameraPosition.y+7.)*(.023+.064/clarity));
  float facing=max(dot(dir,underwaterSun),0.);
  float shallow=smoothstep(-.94,.88,dir.y);
  vec3 sea=mix(lagoon*vec3(.08,.14,.21),lagoon*vec3(.84,1.19,.93),shallow);
  sea+=vec3(.03,.16,.11)*smoothstep(-.08,.85,dir.y);
  sea+=vec3(.36,.42,.36)*pow(facing,8.);
  // The sun and each viewing ray define a plane. Vary the scattered
  // sunlight by that plane's angle to form continuous shafts below the waves.
  vec2 lightSlope=underwaterSun.xz/underwaterSun.y;
  vec2 radial=dir.xz-dir.y*lightSlope;
  vec2 span=radial/max(.06,length(radial));
  vec2 q=(cameraPosition.xz-cameraPosition.y*lightSlope)*.016+diveTime*vec2(.004,.008);
  // Long refracted shafts and finer moving shafts come from different
  // wave scales. Use the same three samples on open water and haze.
  vec3 swell=texture2D(diveNoise,q+span*.33).rgb;
  vec3 ripples=texture2D(diveNoise,q*.61+span*.8).rgb;
  vec3 streak=texture2D(diveNoise,q+span*1.79).rgb;
  float broad=swell.b*.55+ripples.g*.45;
  float thin=streak.g*.71+ripples.b*.29;
  float shaft=(broad-.5)*.62 + (thin-.5)*(.32+.56*broad);
  float cone=smoothstep(.01,.19,length(radial));
  float incidence=.063+.20*max(0.,dir.y)+.42*facing*facing;
  float daylightPath=exp(min(0.,cameraPosition.y+3.)*(.018+.19/clarity));
  sea+=vec3(.51,.935,.88)*shaft*incidence*cone*daylightPath;
  sea+=vec3(.095,.225,.197)*pow(facing,3.)*daylightPath;
  return sea*day*irradiance+vec3(texture2D(diveNoise,gl_FragCoord.xy/256.).r-.5)*.009;
}
`;

// Inject the same absorption, sun caustics and distance haze into every
// lit material, including the animated instanced fish.
function underwater(material, uniforms) {
  const original = material.onBeforeCompile.bind(material);
  const key = material.customProgramCacheKey();
  const self = !!material.userData.excludeBeam;
  material.customProgramCacheKey = () =>
    key +
    (self ? "-water-self" : "-water") +
    (uniforms.sunCover ? "-cover" : "");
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
          waterFunctions +
          (uniforms.sunCover ? sunShadeShader : ""),
      )
      .replace(
        "#include <fog_fragment>",
        `
        vec3 path=diveWorld-cameraPosition;
        if(diveNight>.5 && diveWorld.y>=-.03){
          // Warm working lights run along the deck. Anchor their falloff
          // to the moving boat for the main view and both optical passes.
          vec2 rel=diveWorld.xz-vessel.xy;
          vec2 dock=mat2(vessel.w,-vessel.z,vessel.z,vessel.w)*rel;
          vec3 lamp=vec3(dock.x,diveWorld.y-3.38,dock.y-clamp(5.*floor(.5+dock.y*.2),-10.,10.));
          float cabin=1./(1.+.24*dot(lamp,lamp));
          float reach=1.-smoothstep(2.5,5.,abs(dock.x));
          vec3 light=vec3(.19,.29,.48)+vec3(1.18,.89,.51)*cabin*reach;
          gl_FragColor.rgb*=light;
        }
        if(airPass>.5){
          if(diveWorld.y<-.03) discard;
        }else if(cameraPosition.y<0.&&diveWorld.y>.12){
          // The refraction pass already supplies the air side of the boat.
          // A second, straight sight line would ghost across the underside.
          discard;
        }else if(cameraPosition.y>0.&&diveWorld.y>0.){
          gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(.78,.91,.96),vec3(.079,.13,.19),diveNight),smoothstep(64.,480.,length(path))*.23);
        }else{
        // Only the submerged part of a sight line loses contrast in water.
        float wetFraction=clamp(max(-cameraPosition.y,-diveWorld.y)/max(.0001,abs(path.y)),0.,1.);
        float range=length(path)*wetFraction;
        float depth=max(-diveWorld.y,0.);
        float k=fogDensity*range;
        float transmission=exp(-.72*k-.59*k*k);
        vec2 source=diveWorld.xz-diveWorld.y*underwaterSun.xz/underwaterSun.y;
        // Project the same moving field onto skin, sand, wrecks and coral.
        // Cross swell bends the ridges as two wave trains pass each other.
        vec2 w=source/5.6;
        vec2 wind=diveTime*vec2(.052,.027);
        vec2 bend=texture2D(caustics,w*.37-wind*.39).gb-.5;
        vec3 first=texture2D(caustics,w+wind+.098*bend).rgb;
        vec2 crossed=mat2(.8,-.6,.6,.8)*w*.77;
        float second=texture2D(caustics,crossed-wind*.63+.049*(first.gb-.5)).r;
        float shine=.61*first.r+.39*second;
        float lightPath=smoothstep(.1,2.8,depth)*exp(-depth*(.031+.40/clarity));
        // Modulate narrow caustics by a metre-scale light envelope. The
        // refracted coordinates are shared by the reef and moving animals.
        float pool=clamp(dot(bend,vec2(.73,1.19))+.49,0.,1.);
        float web=((shine-.149)*2.53+(.73*pool-.35))*lightPath;
        // Clear ocean water, green inshore water and suspended sediment
        // affect blue/green transmission differently. Retain pigment up
        // close. The lamp still follows its own shorter optical path.
        vec3 tint=exp(-attenuation*(max(depth-2.,0.)+vec3(1.44,1.04,.98)*range));
        vec3 geometric=cross(dFdx(diveWorld),dFdy(diveWorld));
        vec3 face=geometric/max(1e-12,length(geometric));
        float openness=max(0.,dot(face,underwaterSun));
        float skyAccess=1.;
        ${uniforms.sunCover ? "if(diveNight<.5) skyAccess=daylightAt(diveWorld,face,underwaterSun);" : ""}
        vec2 underHull=mat2(vessel.w,-vessel.z,vessel.z,vessel.w)*(source-vessel.xy);
        float rim=length(max(abs(underHull)-vec2(1.,7.1),0.));
        float shadow=(1.-smoothstep(.73,2.1+depth*.12,rim))*exp(-.06*depth);
        vec3 lit=gl_FragColor.rgb*tint*(.98+.112*openness-.26*shadow+
          web*(.14+.86*openness)*(1.-shadow)*skyAccess);
        lit*=mix(vec3(.54,.68,.74),vec3(1.),skyAccess);
        float power=0.;
        lit*=1.09;
        if(diveNight>.5){
          vec2 transom=vessel.xy+vec2(-vessel.z,vessel.w)*10.8;
          vec3 stern=vec3(diveWorld.xz-transom,depth);
          float beacon=1./(1.+.32*dot(stern,stern));
          // Keep the original material response for the diver's torch.
          // Only the ambient contribution is moonlit. No daylight web.
          lit=gl_FragColor.rgb*tint*(vec3(.15,.28,.40)*(.64+.36*openness)+vec3(.12,.69,.62)*beacon);
          transmission*=exp(-.083*range);
        }
        ${
          self
            ? ""
            : `
        // Unlike a screen-space spotlight this beam originates at the
        // glove. Geometry behind the emitter gets no reflected light.
        if(torch>.5){
          vec3 ray=diveWorld-lampLens;
          float dist=max(.001,length(ray));
          vec3 emission=ray/dist;
          float alignment=dot(emission,beamAxis);
          float spot=smoothstep(.924,.993,alignment);
          float spill=smoothstep(.77,.98,alignment);
          float incidence=max(0.,-dot(emission,face));
          vec3 tissue=gl_FragColor.rgb;
          #if defined(PHONG) || defined(STANDARD) || defined(LAMBERT)
            // Use the same fine surface normal and pigment as the reef
            // material. Daylight shading is independent of the torch.
            vec3 fineNormal=normal*mat3(viewMatrix);
            incidence=mix(incidence,clamp(-dot(emission,fineNormal),0.,1.),.80);
            vec3 albedo=sRGBTransferOETF(vec4(max(diffuseColor.rgb,vec3(0.)),1.)).rgb;
            tissue=mix(albedo,tissue,.20);
          #endif
          float spread=1./(1.+dist*dist*.038);
          float hotspot=smoothstep(.967,.999,alignment);
          // The hotspot is still forming within arm's reach. Control
          // its peak there, retaining a broad pool of light at night.
          float gain=mix(.77,1.,smoothstep(.58,2.55,dist))
            +diveNight*mix(.51,1.04,smoothstep(.85,3.6,dist))+.48*(1.-skyAccess);
          power=(.62*spot+.23*spill+.40*hotspot)*spread*incidence*gain;
          // Both legs of the beam travel through the local water. Add
          // its return in approximate linear light before rolling off peaks.
          float gray=dot(tissue,vec3(.2126,.7152,.0722));
          vec3 pigment=max(vec3(0.),mix(vec3(gray),tissue,1.125));
          vec3 reflected=pigment*vec3(1.29,1.17,1.08)*exp(-attenuation*(dist+range));
          lit=sqrt(lit*lit+reflected*reflected*power);
          // Roll off the brightest part of a close beam without clipping
          // one colour channel before the others on pale limestone.
          float peak=max(lit.r,max(lit.g,lit.b));
          float excess=max(0.,peak-.71);
          float knee=.71+.29*excess/(.29+excess);
          lit*=mix(1.,min(1.,knee/max(.001,peak)),smoothstep(.05,.38,power));
        }
        `
        }
        vec3 haze=diveWater(normalize(path));
        if(caveShade>.0){
          float shade=caveShade*smoothstep(7.,11.,depth);
          float outside=smoothstep(12.,17.,length(diveWorld.xz));
          haze*=mix(1.,.16,shade*(1.-outside));
          lit*=mix(1.,.29+.71*min(1.,power*1.85),shade*(1.-outside));
        }
        gl_FragColor.rgb=mix(haze,lit,mix(transmission,1.,min(.43,power*mix(.54,.73,diveNight))));
        if(diveNight>.5)gl_FragColor.rgb+=nightScatter(normalize(path),range);
        // Estimate the illuminated water between this surface and the
        // camera. Stop at the closest visible fragment to avoid drawing
        // the cone through objects, including the diver's tank.
        if(trail>.5){
          vec3 origin=cameraPosition-lampLens;
          vec3 sight=normalize(path);
          float cosine=dot(sight,beamAxis);
          float along=dot(origin,beamAxis);
          float t=(cosine*along-dot(origin,sight))/max(1.-cosine*cosine,.0001);
          vec3 sampleRay=origin+clamp(t,0.,range)*sight;
          float reach=dot(sampleRay,beamAxis);
          float width=.034+.295*max(0.,reach);
          vec3 radial=sampleRay-reach*beamAxis;
          float core=exp(-dot(radial,radial)*2.4/(width*width));
          float waterLight=core*smoothstep(.02,.26,reach)*exp(-.57*abs(reach));
          gl_FragColor.rgb+=vec3(.22,.29,.27)*waterLight*clamp(16./clarity,.55,1.3);
        }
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
  const underwaterSun = sun.clone().multiplyScalar(1 / 1.333);
  underwaterSun.y = Math.sqrt(1 - underwaterSun.x ** 2 - underwaterSun.z ** 2);
  const midday = sun.clone();
  const moon = sun.clone().setY(0.29).normalize();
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
    attenuation: { value: new T.Vector3() },
    irradiance: { value: 1 },
    diveNight: { value: 0 },
    torch: { value: 0 },
    trail: { value: 0 },
    lampLens: { value: scene.userData.diveLamp?.lens ?? new T.Vector3() },
    beamAxis: {
      value: scene.userData.diveLamp?.axis ?? new T.Vector3(0, 0, -1),
    },
    caveShade: { value: 0 },
    diveTime: { value: 0 },
    diveNoise: { value: noiseMap(random) },
    caustics: { value: causticMap() },
    diveSun: { value: sun },
    underwaterSun: { value: underwaterSun },
  };
  uniforms.airPass = { value: 0 };
  scene.getObjectByName("Dive boat")?.traverse((o) => {
    if (o.material && !o.material.transparent) o.material.fog = true;
  });
  const motion = surfaceMotion(scene, site, uniforms);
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
  const shade = bakeSunShade(renderer, scene, site, underwaterSun);
  const submerged = { ...uniforms, ...shade?.uniforms };
  for (const m of mats) underwater(m, submerged);
  const shoreline = distantCoast(site);
  const sky = new T.Mesh(
    new T.SphereGeometry(610, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        ...uniforms,
        coastRidges: { value: shoreline.map },
        coastProfile: { value: shoreline.profile },
      },
      vertexShader: `varying vec3 ray;
      void main(){ ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader:
        waterFunctions +
        atmosphere +
        distantCoastShader +
        `
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        vec3 rgb;
        if(cameraPosition.y<=0.){
          rgb=diveWater(d);
          float glare=pow(max(dot(d,underwaterSun),0.),54.);
          rgb+=vec3(.59,.82,.73)*glare*exp(cameraPosition.y*(.042+.32/clarity))*irradiance*mix(1.,.047,diveNight);
          if(diveNight>.5)rgb+=nightScatter(d,clarity);
        }else{
          rgb=forestHorizon(d,daylight(d));
          if(d.y<0.)rgb=mix(mix(vec3(.54,.74,.85),vec3(.78,.887,.96),smoothstep(.0,.01,-d.y)),vec3(.08,.14,.209),diveNight);
          rgb*=.54+.46*irradiance;
        }
        gl_FragColor=vec4(rgb,1.);
      }`,
    }),
  );
  if (shade) sky.material.addEventListener("dispose", shade.dispose);
  sky.material.addEventListener("dispose", () => shoreline.map.dispose());
  sky.renderOrder = 1000;
  sky.material.addEventListener("dispose", () =>
    uniforms.ripples.value.dispose(),
  );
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
      uniform float diveNight;
uniform vec3 lampLens;
uniform vec3 beamAxis;
      uniform vec3 flow;
      varying float alpha;
      void main(){
        vec3 p=position+flow+vec3(.012*diveTime+.13*sin(position.y+diveTime),.017*diveTime,.012*diveTime);
        vec3 local=mod(p-cameraPosition,32.)-16.;
        vec4 mv=viewMatrix*vec4(local+cameraPosition,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(21./-mv.z,1.,6.);
        alpha=.49*(1.-smoothstep(1.,14.,length(local)))*smoothstep(.2,.7,-mv.z)*(.75+.25*sin(position.z*47.+diveTime));
        vec3 fromLens=local+cameraPosition-lampLens;
        alpha*=mix(1.,.056,diveNight)+torch*smoothstep(.91,.986,dot(normalize(fromLens),beamAxis))*mix(1.55,2.9,diveNight)/(1.+.08*dot(fromLens,fromLens));
      }`,
      fragmentShader: `varying float alpha;
      void main(){gl_FragColor=vec4(.69,.96,1.,alpha*(1.-smoothstep(0.,.5,length(gl_PointCoord-.5))));}`,
    }),
  );
  specks.frustumCulled = false;
  scene.add(specks);
  const tint = new T.Color();
  const fill = scene.children.find((o) => o.isHemisphereLight);
  const wreck = [9, 10, 11, 40, 44].includes(site.index);
  return (t, camera, light, settings, drift) => {
    const top = camera.position.y > 0;
    if (site.index === 42) {
      uniforms.caveShade.value =
        (1 -
          T.MathUtils.smoothstep(
            Math.hypot(camera.position.x, camera.position.z),
            5.4,
            13.8,
          )) *
        T.MathUtils.smoothstep(-camera.position.y, 10, 15);
    }
    scene.fog.density = 1 / settings.visibility;
    uniforms.flow.value.copy(drift);
    uniforms.lagoon.value.fromArray(
      tint.setHex(settings.color, T.LinearSRGBColorSpace).toArray(),
    );
    // Display-space approximation. The site water preset sets the hue,
    // while the adjustable visibility still controls contrast distance.
    const coastal = T.MathUtils.smoothstep(tint.g - tint.b, -0.36, 0.12);
    const sediment = T.MathUtils.smoothstep(settings.particles, 23, 86);
    uniforms.attenuation.value.set(
      0.02 + 0.006 * sediment,
      0.0108 - 0.0063 * coastal,
      0.0029 + 0.0118 * coastal + 0.0047 * sediment,
    );
    const night = !!settings.night;
    if (night !== Boolean(uniforms.diveNight.value)) {
      uniforms.diveNight.value = night ? 1 : 0;
      if (scene.userData.coast?.userData.night)
        scene.userData.coast.userData.night.value = uniforms.diveNight.value;
      scene.userData.boatLights?.(night);
      sun.copy(night ? moon : midday);
      underwaterSun.copy(sun).multiplyScalar(1 / 1.333);
      underwaterSun.y = Math.sqrt(
        1 - underwaterSun.x ** 2 - underwaterSun.z ** 2,
      );
    }
    uniforms.irradiance.value = night ? 1 : Math.sqrt(settings.sun / 88);
    direct.intensity = night ? 0.85 : top ? 2.6 : settings.sun * 0.031;
    fill.intensity = night
      ? 1.16
      : top
        ? 1.77
        : (wreck ? 0.69 : 0.4) + settings.sun * 0.012;
    specks.visible = !top;
    dust.setDrawRange(0, Math.floor(settings.particles * 74));

    uniforms.torch.value = light ? 1 : 0;
    uniforms.trail.value = light && scene.userData.player?.visible ? 1 : 0;
    direct.target.position.copy(camera.position);
    direct.position
      .copy(camera.position)
      .addScaledVector(top ? sun : underwaterSun, 65);
    sky.position.copy(camera.position);
    uniforms.diveTime.value = t;
    motion(t, settings);
    surface(camera);
  };
}

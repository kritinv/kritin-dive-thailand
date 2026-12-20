// Fish shaders describe the surface in undeformed body coordinates. A
// pixel's footprint in this frame tells us which details will resolve,
// regardless of the animal's size, screen density or camera field of view.
const textureFunctions = `
uniform vec4 skinTraits;
float scaleHash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float scaleNoise(vec2 p){
  vec2 q=floor(p);
  vec2 f=smoothstep(vec2(0.),vec2(1.),fract(p));
  return mix(mix(scaleHash(q),scaleHash(q+vec2(1.,0.)),f.x),
             mix(scaleHash(q+vec2(0.,1.)),scaleHash(q+1.),f.x),f.y)-.5;
}
vec3 surfaceAxis(vec2 uv, vec3 dx, vec3 dy){
  vec3 axis=uv.x*dx+uv.y*dy;
  return axis*inversesqrt(max(dot(axis,axis),1e-19));
}
// Project a broad overhead source into the iris's own coordinate frame.
// The reflection moves across the pupil when a fish turns. The original
// eye helper still filters its footprint and suppresses distant glints.
vec3 scaleEyeView;
vec2 scaleCatch(vec2 irisUV, float mask){
  vec2 s=dFdx(irisUV), t=dFdy(irisUV);
  vec3 dx=-dFdx(scaleEyeView), dy=-dFdy(scaleEyeView);
  if(mask<=0.) return vec2(0.);
  vec3 halfRay=normalize(scaleEyeView)+mat3(viewMatrix)*vec3(.29,.94,-.17);
  return vec2(-.045,.06)+.31*vec2(
    dot(halfRay,surfaceAxis(vec2(s.x,t.x),dx,dy)),
    dot(halfRay,surfaceAxis(vec2(s.y,t.y),dx,dy)));
}
`;

// Scale spacing, relief, fin rays and reflectivity are artistic controls.
// Keep these as uniforms so different species can share a shader bank.
export function surfaceTraits(name) {
  if (/shark|manta|ribbontail|stingray|mobula|eagle ray|whipray/i.test(name))
    return ["denticle", 1, 0, 0, 0.52];
  if (
    /turtle|moray|krait|pipefish|eel|seahorse|frogfish|puffer|boxfish|porcupine|cowfish|trunkfish|burrfish/i.test(
      name,
    )
  )
    return ["smooth", 1, 0, 0, 0.3];
  if (/tuna|bonito|mackerel/i.test(name))
    return ["scale", 1.87, 0.23, 49, 1.04];
  if (/parrotfish|wrasse|hogfish|tuskfish/i.test(name))
    return ["scale", 0.67, 1.04, 44, 0.51];
  if (/grouper|hind|cod|rockfish|lionfish|stonefish|scorpionfish/i.test(name))
    return ["scale", 1.63, 0.44, 65, 0.32];
  if (/trevally|jack|scad|pompano|queenfish|barracuda/i.test(name))
    return ["scale", 1.52, 0.54, 53, 1.15];
  if (/glassfish|silverside|anchov|sardine|fusilier|sweeper/i.test(name))
    return ["scale", 0.94, 0.74, 48, 0.97];
  if (
    /butterfly|angel|damsel|chromis|anemonefish|sergeant|tang|surgeon/i.test(
      name,
    )
  )
    return ["scale", 0.81, 0.83, 61, 0.43];
  return ["scale", 1, 0.78, 54, 0.67];
}

// Stagger the curved overlapping rows, bend the lateral line toward the
// peduncle, and use the local slope of each plate to break up highlights.
const scaleRows = `
  float lateral=skinPos.y-.057*smoothstep(-.237,.241,skinPos.x);
  // The plate field and its two existing noise samples move together
  // in bind space. Each side has its own slightly irregular overlap.
  vec2 field=skinPos.xy+vec2(.23,.041)*skinPos.z+scaleSeed*vec2(.117,.062);
  float variation=scaleNoise(field*vec2(30.,85.));
  float flecks=scaleNoise(field*vec2(127.,253.))*fine;
  vec2 cell=vec2(skinPos.x*48.+lateral*lateral*22.,lateral*68.)*skinTraits.x;
  cell+=.117*vec2(sin(41.*field.y),sin(19.*field.x))+
    vec2(.18,-.11)*variation+vec2(.026,.019)*flecks;
  float v=fract(cell.y)-.5;
  cell.x+=.5*floor(cell.y)+(.94+.26*variation)*v*v;
  float u=fract(cell.x);
  float pigment=scaleHash(floor(cell))-.5;
  float frequency=footprint*skinTraits.x;
  float aa=clamp(frequency*41.,.036,.36);
  float seam=1.-smoothstep(.021,.021+aa,min(u,1.-u));
  float lip=1.-smoothstep(.061,.061+aa,abs(u-.144));
  float rowMask=1.-smoothstep(.24,.5,abs(v));
  // Fade the high-frequency normal and reflected colour together, before
  // the short axis of a plate falls below two screen pixels.
  float visible=plates*rowMask*(1.-smoothstep(.003,.0074,frequency));
  float relief=visible*skinTraits.y;
  // Fine growth rings on the outer field of each plate, with small
  // perforations tracing the sensory canal. Fade before subpixel shimmer.
  float resolved=1.-smoothstep(.00085,.0026,frequency);
  float annulus=cos(24.8*u+16.*v*v+pigment)*resolved;
  float pore=1.-smoothstep(.035,.083+aa,abs(u-.43));
  float canal=(1.-smoothstep(.0011,.0036+footprint,abs(lateral)))*pore;
  float opal=.23*lip-.34*seam+.126*pigment+.065*annulus-.58*canal;
  diffuseColor.rgb*=1.+relief*opal+.14*detail*variation+.073*flecks;
  diffuseColor.rgb+=relief*lip*vec3(.014,.029,.031);
  specularStrength*=1.+relief*(1.26*lip-.57*seam+.37*pigment);
  // Reflections along a school change across a turn as the overlapping
  // scale rows tip toward the overhead light. Strongest on silver flanks.
  vec3 viewToEye=normalize(vViewPosition);
  vec3 skyLight=normalize(mat3(viewMatrix)*vec3(.12,1.,.27));
  float incidence=dot(reflect(-viewToEye,normal),skyLight);
  float luster=smoothstep(-.06,.94,incidence+.13*pigment*visible+.084*variation)*skinTraits.w;
  float silver=smoothstep(.035,.38,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)));
  vec3 opalescence=mix(vec3(.043,.099,.156),vec3(.195,.247,.224),luster);
  // Thin-film colours shift across the reflective flank as the fish banks.
  float film=dot(normal,viewToEye)*9.+skinPos.y*29.+.3*pigment*visible+.57*variation;
  opalescence*=1.+silver*.21*cos(vec3(0.,2.1,4.2)+film);
  float fleckLight=1.+.32*variation+visible*(.32*lip-.25*seam+.23*pigment);
  float gillArc=abs(skinPos.x - .23 - skinPos.y*skinPos.y*2.1);
  float cover=1.-smoothstep(.001,.004+footprint,gillArc);
  float operculum=detail*(1.-smoothstep(.02,.07,abs(skinPos.y+.012)));
  diffuseColor.rgb*=1.-.25*cover*operculum;
  diffuseColor.rgb+=opalescence*fleckLight*luster*(.22+.78*silver)*detail;
  float ripple=.081*sin(6.283*u)+.147*(seam-lip);
  slopeX=relief*(ripple+.041*annulus-.066*canal);
  slopeY=relief*(.181*v+.137*v*ripple);
`;

const finRays = `
  // Spokes radiate from the base of the fin. The thinner web between
  // them reflects more blue light than the opaque rays.
  bool tailFin=skinPos.x<-.31;
  vec2 root=tailFin?vec2(-skinPos.x-.31,skinPos.y):
    (sectionId>1.5?vec2(abs(skinPos.z)-.04,skinPos.x-.187):vec2(abs(skinPos.y)-.046,skinPos.x));
  float theta=atan(root.y,root.x+.0001);
  float radius=length(root);
  float stem=theta*skinTraits.z+radius*6.;
  float split=smoothstep(.055,.14,radius);
  float strands=cos(stem)*.5+.5;
  float fork=cos(stem*2.)*.5+.5;
  float rib=pow(mix(strands,fork,split*.82),5.);
  float web=scaleNoise(vec2(radius*76.,theta*25.));
  float joints=1.-smoothstep(.02,.118+footprint*9.,abs(fract(radius*109.+theta*.8)-.5));
  float soft=.5+.5*sin(radius*194.);
  rib*=1.-.46*joints*(1.-smoothstep(.0005,.004,footprint));
  float visibleRays=detail*smoothstep(.023,.096,radius)*(1.-smoothstep(.002,.013,footprint));
  diffuseColor.rgb*=1.+visibleRays*(.309*rib+.162*web+.043*soft-.163);
  diffuseColor.rgb+=visibleRays*vec3(.006,.019,.021)*(1.-rib);
  slopeY=.087*visibleRays*sin(stem);
  float edge=1.-abs(dot(normal,normalize(vViewPosition)));
  diffuseColor.rgb+=vec3(.025,.062,.073)*visibleRays*edge*edge*(1.-rib);
`;

// Sharks and rays have denticles instead of overlapping bony scales.
// Preserve the large anatomical markings underneath the speckled surface.
const sharkSkin = `
  vec2 plane=vec2(skinPos.x,skinPos.y-abs(skinPos.z)*.76);
  float flecks=scaleNoise(plane*vec2(557.,731.));
  float mottles=scaleNoise(plane*vec2(84.,149.));
  float pores=scaleNoise(plane*vec2(208.,354.));
  float micro=1.-smoothstep(.001,.006,footprint);
  diffuseColor.rgb*=1.+detail*(.204*mottles+.191*pores*fine+.213*flecks*micro);
  vec2 ridges=plane*vec2(208.,491.);
  float keel=sin(ridges.y+sin(ridges.x)*1.35)*micro;
  diffuseColor.rgb*=1.+.086*keel;
  slopeX=.081*micro*pores;
  slopeY+=keel*.057;
  slopeY+=.105*micro*flecks;
  specularStrength*=1.+.72*mottles*detail;
`;

const softSkin = `
  vec2 uvSkin=vec2(skinPos.x,skinPos.y+abs(skinPos.z)*.63);
  float mottle=scaleNoise(uvSkin*vec2(63.,104.));
  float grain=scaleNoise(uvSkin*315.);
  diffuseColor.rgb*=1.+detail*(.19*mottle+.18*grain*fine);
  float fold=sin(skinPos.y*264.+5.1*mottle);
  diffuseColor.rgb*=1.+.049*fold*fine;
  slopeX=.054*grain*fine+.046*fold*fine;
  slopeY=.047*mottle*detail;
`;

function detailShader(extra, pattern, seed) {
  const position = extra ? "coordinates" : "skinPoint";
  const section = extra ? "part" : "skinSection";
  return `#include <normal_fragment_maps>
  {
    vec3 skinPos=${position};
    float sectionId=${section};
    vec3 gx=dFdx(skinPos),gy=dFdy(skinPos);
    float footprint=max(length(gx),length(gy));
    vec3 dx=-dFdx(vViewPosition),dy=-dFdy(vViewPosition);
    if(footprint<.034){
      float detail=1.-smoothstep(.006,.034,footprint);
      float fine=1.-smoothstep(.002,.009,footprint);
      float scaleSeed=${seed};
      float plates=1.-smoothstep(.189,.281,skinPos.x);
      float slopeX=0.,slopeY=0.;
      ${pattern}
      vec3 tangent=surfaceAxis(vec2(gx.x,gy.x),dx,dy);
      vec3 bitangent=surfaceAxis(vec2(gx.y,gy.y),dx,dy);
      normal=normalize(normal+slopeX*tangent+slopeY*bitangent);
      float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      diffuseColor.rgb+=vec3(.009,.024,.031)*fresnel*detail;
    }
  }`;
}

// Mirror the bright opening at the water surface in the *moving* flank.
// Preserve a broad flash at distance where scale relief is subpixel. This
// keeps an entire passing school from taking on the same flat grey tone.
const flankLight = `
  {
    vec3 eyeRay=normalize(vViewPosition);
    vec3 bounce=reflect(-eyeRay,normal)*mat3(viewMatrix);
    float grazing=1.-clamp(dot(eyeRay,normal),0.,1.);
    float silver=smoothstep(.08,.44,min(diffuseColor.r,diffuseColor.g));
    float spec=smoothstep(.53,.98,skinTraits.w);
    float foil=spec*silver;
    float windowLight=smoothstep(.47,.83,bounce.y);
    // Keep the wide blue sky window but offset its brighter, warmer
    // crescent. A bank lights one side first and fades over the shoulder.
    float flash=smoothstep(.78,.998,dot(bounce,vec3(.29,.94,-.17)));
    float backlight=smoothstep(.06,.89,dot(eyeRay,mat3(viewMatrix)*vec3(0.,-1.,0.)));
    float fin=step(.5,skinSection);
    // Light passes through the thin fin web. Use a low additive term
    // to keep the opaque depth buffer shared by all three geometry levels.
    outgoingLight+=fin*backlight*(vec3(.009,.034,.052)+diffuseColor.rgb*.16);
    outgoingLight*=1.-.18*foil*(1.-windowLight);
    float returnLight=smoothstep(.004,.23,dot(outgoingLight,vec3(.22,.67,.11)));
    outgoingLight+=vec3(.55,.83,1.)*(
      foil*.109*windowLight+(.012+.047*windowLight)*grazing*grazing);
    outgoingLight+=vec3(.92,1.,.94)*foil*flash*flash*(.077+.25*returnLight);
  }
`;

const enhanced = new WeakSet();
export function enhanceFish(material, label) {
  if (!material.isMeshPhongMaterial || enhanced.has(material)) return;
  enhanced.add(material);
  const name = material.customProgramCacheKey();
  const [finish, ...traits] = surfaceTraits(label || name);
  const previous = material.onBeforeCompile.bind(material);
  material.customProgramCacheKey = () => name + "-scales-" + finish;
  material.onBeforeCompile = (shader, renderer) => {
    previous(shader, renderer);
    const source = shader.fragmentShader;
    const extra = source.includes("varying vec3 coordinates;");
    if (!extra && !source.includes("varying vec3 skinPoint;")) return;
    shader.uniforms.skinTraits = { value: traits };
    const bony = `if(sectionId>.5 || skinPos.x<-.34){${finRays}}else{${scaleRows}}`;
    const pattern =
      finish === "denticle" ? sharkSkin : finish === "smooth" ? softSkin : bony;
    const seed = source.includes("varying float hueShift;") ? "hueShift" : "0.";
    shader.fragmentShader =
      textureFunctions +
      source.replace(
        "#include <normal_fragment_maps>",
        detailShader(extra, pattern, seed),
      );
    if (!extra && finish === "scale")
      shader.fragmentShader = shader.fragmentShader
        // Replace only the shared eye's fixed glint and the legacy
        // crosshatch. Preserve species paint and the fin-ray fallback.
        .replace(
          "#include <map_fragment>",
          "#include <map_fragment>\nscaleEyeView=vViewPosition;",
        )
        .replace(
          "relative-vec2(-.22,.32)",
          "relative-scaleCatch(relative,closeEye*lid)",
        )
        .replace(".048*scales", "0.")
        .replace(
          "#include <opaque_fragment>",
          flankLight + "\n#include <opaque_fragment>",
        );
  };
}

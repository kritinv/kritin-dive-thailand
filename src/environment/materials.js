// Use undeformed local coordinates, keeping scuffs and salt stains attached
// to the deck, cylinder and wetsuit while their parent transforms change.
const grain = `
  varying vec3 equipmentPoint;
  float equipmentHash(vec3 v){
    vec3 p=fract(v*.1031);
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  float stipple(vec3 p){
    vec3 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    vec2 lo=mix(vec2(equipmentHash(i),equipmentHash(i+vec3(0,1,0))),
                vec2(equipmentHash(i+vec3(1,0,0)),equipmentHash(i+vec3(1,1,0))),f.x);
    i.z+=1.;
    vec2 hi=mix(vec2(equipmentHash(i),equipmentHash(i+vec3(0,1,0))),
                vec2(equipmentHash(i+vec3(1,0,0)),equipmentHash(i+vec3(1,1,0))),f.x);
    vec2 pair=mix(lo,hi,f.z);
    return mix(pair.x,pair.y,f.y)-.5;
  }
`;
const boatFinish = `
  float salt=stipple(p*vec3(17.,1.9,15.))+.6*stipple(p*vec3(34.,6.,31.));
  float scratches=stipple(p*vec3(23.,139.,6.))*fine;
  float timber=step(diffuseColor.g*1.84+.023,diffuseColor.r)*step(.04,diffuseColor.g);
  float seams=1.-smoothstep(.007,.022+px,abs(fract((p.x+.03)*6.3)-.5));
  float grain=stipple(p*vec3(126.,133.,3.9))+.62*stipple(p*vec3(291.,146.,9.));
  diffuseColor.rgb*=1.+.23*salt+.24*scratches+timber*(.54*grain-.42*seams)*fine;
  diffuseColor.rgb+=vec3(.087,.065,.034)*smoothstep(.32,.68,salt);
  normal=normalize(normal+vec3(.054*grain,.053*scratches,.035*salt)*fine);
`;
const diverFinish = `
  // Surface detail stays in bind space as the skinned limbs turn. Resolve
  // the finer weave only when its thread spacing exceeds the pixel footprint.
  float cloth = 1.-step(.5,equipmentKind);
  float hair = step(4.5,equipmentKind);
  float skin = step(3.5,equipmentKind)-hair;
  float glass = step(2.5,equipmentKind)-skin-hair;
  float metal = step(1.5,equipmentKind)-glass-skin-hair;
  float rubber = 1.-cloth-glass-metal-hair-skin;
  float micro = 1.-smoothstep(.00065,.003,px);
  float threads = sin((p.z+p.x+.35*p.y)*1420.)*
                  sin((p.z-p.x-.66*p.y)*1240.)*micro;
  float wear = stipple(p*vec3(82.,86.,49.));
  float creases = stipple(p*vec3(29.,32.,112.));
  float scratch = stipple(p*vec3(363.,411.,38.))*fine;
  float rub = stipple(p*vec3(46.,43.,11.));
  vec3 eyeDir = normalize(vViewPosition);
  float edge = 1.-clamp(dot(normal,eyeDir),0.,1.);
  float fresnel = edge*edge*edge;
  float grain = (wear+.56*scratch)*fine;
  float scrape = smoothstep(.21,.42,scratch+.1*rub);
  float scuff = .012*scrape+.003*rub;
  diffuseColor.rgb *= 1.+cloth*(.34*threads+.32*grain+.17*creases)
    +metal*(.06*wear+.13*scratch-.23*scrape)
    +rubber*(.12*rub+.26*grain);
  diffuseColor.rgb += vec3(.79,.92,1.)*(cloth*(.002+.016*fresnel)
    +rubber*(scuff+.012*edge*edge)+metal*.045*scrape);
  // Project the bumps through screen derivatives of the animated surface.
  // A bend then rotates the grain with its glove or knee.
  vec3 dx=-dFdx(vViewPosition),dy=-dFdy(vViewPosition);
  vec3 du=cross(dy,normal),dv=cross(normal,dx);
  float jacobian=dot(dx,du);
  float relief=cloth*(threads*.000097+creases*.00094+grain*.00031)
    +rubber*(grain*.00024+scuff*.00072)+metal*scratch*.000125;
  vec3 gradient=du*dFdx(relief)+dv*dFdy(relief);
  normal=normalize(normal-gradient*sign(jacobian)/max(abs(jacobian),1.e-10));
  // Different finishes share one draw. Narrow highlights follow the tank
  // and wet lens. A rubber pocket or wetsuit collar scatters the same light.
  vec3 reflected=reflect(-eyeDir,normal)*mat3(viewMatrix);
  float horizon=smoothstep(-.09,.43,reflected.y);
  float sheen=pow(max(0.,dot(reflected,normalize(vec3(.14,.78,.44)))),17.);
  vec3 waterSky=mix(vec3(.019,.034,.039),vec3(.39,.69,.84),horizon);
  diffuseColor.rgb += (metal*(.075+.19*fresnel)+glass*(.26+.49*fresnel))
    *waterSky+vec3(.84,.95,1.)*sheen*(.16*metal+.24*glass);
  float strands=sin(1450.*p.x+16.*sin(p.z*33.))*micro;
  diffuseColor.rgb*=1.+skin*.12*grain+hair*(.22*strands+.34*wear);
  diffuseColor.rgb+=hair*vec3(.057,.046,.037)*(.21+fresnel+sheen*.67)
                       +skin*vec3(.038,.014,.009)*edge;
  specularStrength*=.28*cloth+.76*rubber+2.4*metal+3.2*glass+.35*skin+.38*hair;
`;
export function weatherEquipment(material, kind) {
  material.customProgramCacheKey = () => "finish-" + kind;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      (kind === "diver"
        ? "attribute float finish; varying float equipmentKind;\n"
        : "") +
      "varying vec3 equipmentPoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nequipmentPoint=position;" +
          (kind === "diver" ? " equipmentKind=finish;" : ""),
      );
    shader.fragmentShader =
      (kind === "diver" ? "varying float equipmentKind;\n" : "") +
      grain +
      shader.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
    {
      vec3 p=equipmentPoint;
      float px=max(length(dFdx(p)),length(dFdy(p)));
      float fine=1.-smoothstep(.002,.024,px);
      ${kind === "boat" ? boatFinish : diverFinish}
    }`,
      );
  };
}

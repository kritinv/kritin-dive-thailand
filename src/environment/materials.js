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
  float fabric=1.-smoothstep(.03,.17,max(diffuseColor.r,diffuseColor.b));
  float weave=sin((p.z+p.x)*1209.)*sin((p.z-p.x)*1080.)*fine;
  float rub=stipple(p*vec3(88.,112.,58.));
  float scratch=stipple(p*vec3(352.,411.,38.))*fine;
  diffuseColor.rgb*=1.+.17*rub+.127*scratch+fabric*.27*weave;
  float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
  diffuseColor.rgb+=vec3(.029,.038,.044)*fabric*(.64+rub)*(.32+edge*edge);
  normal=normalize(normal+vec3(.039*weave,.047*scratch,.041*rub)*fine);
`;
export function weatherEquipment(material, kind) {
  material.customProgramCacheKey = () => "finish-" + kind;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 equipmentPoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nequipmentPoint=position;",
      );
    shader.fragmentShader =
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

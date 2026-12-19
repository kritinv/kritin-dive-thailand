import { reefFish, pectorals } from "../fish-geometry.js";

// Lutjanus lutjanus, the schooling bigeye or golden-striped snapper.
// The broad eye stripe is continuous, with oblique lines above it and
// near-horizontal gold lines below. Clear pectorals, bright yellow tail.
export const bigeyeSnapper = {
  name: "Bigeye snapper",
  scientificName: "Lutjanus lutjanus",
  gait: ["school", 0.103, 0.61, 0.1298],
  length: 0.224,
  period: 0.48,
  build: reefFish(0.138),
  pattern: `
    float lat=y-.048*x-.018;
    float lines=abs(fract((lat+max(0.,lat)*x*.67)*40.)-.5);
    vec3 color=mix(vec3(.978,.949,.791),vec3(.573,.658,.582),smoothstep(-.081,.115,y));
    vec3 gold=vec3(.982,.846,.153);
    float stripe=spot(.026,abs(lat));
    if(x<.294)color=mix(color,gold,.62*spot(.131,lines));
    color=mix(color,gold,stripe);
    color=mix(color,gold,.46*smoothstep(.05,.129,y));
    if(x<-.324 || (skinSection>.5 && skinSection<1.5))color=gold;
    if(skinSection>1.5)color=vec3(.788,.784,.613);
    color=eye(color,(p.xy-vec2(.339,.033))/.049);
  `,
};

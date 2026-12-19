import { reefFish } from "../fish-geometry.js";

export const snapper = {
  name: "Bluestripe snapper",
  scientificName: "Lutjanus kasmira",
  gait: ["school", 0.107, 0.56, 0.1336],
  build: reefFish(0.156),
  length: 0.27,
  period: 0.58,
  pattern: `
    vec3 color=mix(vec3(.98,.94,.76),vec3(1.,.69,.04),smoothstep(-.13,-.049,y));
    float bands=(y+.19*x*x-.04*x+.015)/max(.005,.04-.18*x*x);
    if(x>-.259 && x<.284 && y<.14 && bands>-.5 && bands<3.5)
      color=mix(color,vec3(.15,.68,.97),spot(.175,abs(fract(bands+.5)-.5)));
    color=eye(color,(p.xy-vec2(.342,.038))/.043);
  `,
};

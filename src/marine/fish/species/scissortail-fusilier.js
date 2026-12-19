import { reefFish } from "../fish-geometry.js";

export const scissortail = {
  name: "Scissortail fusilier",
  scientificName: "Caesio caerulaurea",
  fieldMarks:
    "A gold stripe on each side and a dark streak on each fork of the tail",
  gait: ["school", 0.122, 0.38, 0.1053],
  build: reefFish(0.112),
  length: 0.265,
  period: 0.49,
  pattern: `
    vec3 color=mix(vec3(.81,.94,.99),vec3(.054,.35,.62),smoothstep(-.038,.061,y));
    float stripe=abs(y-.096*x-.026);
    color=mix(color,vec3(1.,.819,.149),spot(.019,stripe));
    if(x<-.33) color*=1.-.78*spot(.019,abs(abs(y)+.99*(x+.324)));
    if(length(p.xy-vec2(.207,-.016))<.016) color*=.18;
    color=eye(color,(p.xy-vec2(.339,.018))/.034);
  `,
};

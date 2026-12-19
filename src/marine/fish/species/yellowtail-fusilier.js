import { reefFish } from "../fish-geometry.js";

export const yellowtail = {
  name: "Yellowtail fusilier",
  scientificName: "Caesio teres",
  fieldMarks:
    "Blue sides with a wedge of yellow widening towards the yellow tail",
  gait: ["school", 0.117, 0.32, 0.1279],
  build: reefFish(0.136),
  length: 0.347,
  period: 0.54,
  pattern: `
    vec3 color=mix(vec3(1.,.74,.69),vec3(.226,.54,.743),smoothstep(-.084,.031,y));
    float gold=smoothstep(-.014,.021,y-.056-.178*x);
    color=mix(color,vec3(1.,.826,.12),max(gold,1.-smoothstep(-.31,-.255,x)));
    color+=.087*spot(.008,abs(y-.11*x));
    color=eye(color,(p.xy-vec2(.332,.026))/.033);
  `,
};

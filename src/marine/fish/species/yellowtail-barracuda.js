import { reefFish } from "../fish-geometry.js";

export const yellowBarracuda = {
  name: "Yellowtail barracuda",
  gait: ["barracuda", 0.101, 0.84, 0.0583],
  pursuit: true,
  build: reefFish(0.062, true),
  length: 0.448,
  period: 0.73,
  pattern: `
    vec3 color=mix(vec3(.94,.952,.937),vec3(.15,.37,.47),smoothstep(-.014,.046,y));
    color*=1.-.46*spot(.007,abs(y-.018*x));
    if(x<-.306) color=vec3(.94,.81,.18);
    color=eye(color,(p.xy-vec2(.356,.012))/.021);
  `,
};

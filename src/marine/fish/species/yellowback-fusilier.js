import { reefFish } from "../fish-geometry.js";

export const fusilier = {
  name: "Yellowback fusilier",
  build: reefFish(0.119),
  length: 0.31,
  period: 0.46,
  pattern: `
    vec3 color=mix(vec3(.86,.93,.94),vec3(.107,.48,.76),smoothstep(-.075,.061,y));
    float gold=smoothstep(-.008,.009,y-.038-.116*x);
    color=mix(color,vec3(1.,.81,.12),max(gold,1.-smoothstep(-.326,-.285,x)));
    color+=.22*spot(.007,abs(y-.107*x));
    color=eye(color,(p.xy-vec2(.337,.022))/.032);
  `,
};

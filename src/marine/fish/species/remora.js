import { reefFish } from "../fish-geometry.js";

export const remora = {
  name: "Remora",
  gait: ["remora", 0.052, 0.83, 0.063],
  build: reefFish(0.067, true),
  period: 1.34,
  pattern: `
    vec3 color=mix(vec3(.51,.58,.61),vec3(.34,.4,.43),smoothstep(-.048,.051,y));
    color*=1.-.64*spot(.015,abs(y-.004));
    color+=.34*spot(.005,abs(abs(y-.005)-.022));
    color=eye(color,(p.xy-vec2(.368,.005))/.014);
  `,
};

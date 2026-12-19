import { reefFish } from "../fish-geometry.js";

export const glassfish = {
  name: "Glassfish",
  gait: ["school", 0.109, 0.67, 0.0931],
  cadence: 1.9,
  build: reefFish(0.099, true),
  length: 0.107,
  period: 0.276,
  pattern: `
    vec3 color=mix(vec3(.89,.947,.931),vec3(.39,.63,.69),smoothstep(-.052,.067,y));
    color+=.24*spot(.022,abs(y+.008));
    color=eye(color,(p.xy-vec2(.327,.027))/.047);
  `,
};

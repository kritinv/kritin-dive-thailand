import { pinnateBatfish } from "../fish-geometry.js";

export const batfish = {
  name: "Pinnate batfish",
  scientificName: "Platax pinnatus",
  fieldMarks: "Silver adult with two dark bars, short fins and a yellow tail",
  gait: ["batfish", 0.052, 0.45, 0.499],
  batfish: true,
  build: pinnateBatfish,
  length: 0.398,
  period: 1.15,
  pattern: `
    vec3 color=mix(vec3(.86,.87,.835),vec3(.43,.49,.533),smoothstep(-.21,.39,y));
    if (skinSection>.5 || x<-.36) color*=vec3(.94,.81,.38);
    float bands=min(abs(x-.332+.272*y),abs(x-.097+.081*y)*.7);
    color*=.15+.85*smoothstep(.039,.074,bands);
    color=eye(color,(p.xy-vec2(.348,-.005))/.033);
  `,
};

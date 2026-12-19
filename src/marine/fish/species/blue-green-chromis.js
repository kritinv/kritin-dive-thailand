import { reefFish } from "../fish-geometry.js";

export const chromis = {
  name: "Blue-green chromis",
  scientificName: "Chromis viridis",
  fieldMarks:
    "Shimmering blue-green body with no black mark at the base of the side fin",
  gait: ["damsel", 0.083, 0.67, 0.1336],
  build: reefFish(0.166),
  length: 0.089,
  period: 0.303,
  pattern: `
    vec3 color=mix(vec3(.52,.951,.89),vec3(.037,.49,.66),smoothstep(-.11,.14,y));
    if(x<-.26) color+=vec3(.26,.09,.018);
    color=eye(color,(p.xy-vec2(.328,.018))/.047);
  `,
};

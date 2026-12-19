import { reefResident, damselBody } from "../fish-families.js";

export const juvenileBlackDamselfish = reefResident({
  name: "Juvenile black damselfish",
  scientificName: "Neoglyphidodon melas",
  gait: ["damsel", 0.068, 0.67, 0.159],
  build: damselBody(false, 0.217, 0.156, 0.045),
  length: 0.066,
  count: 2,
  sites: [13, 14, 15, 16, 17, 18, 19],
  reefRange: [2, 14],
  homeRadius: 0.72,
  cruiseSpeed: 0.119,
  hovering: true,
  paint: `
  color=vec3(.731,.907,1.);
  if(y>.057+.09*x || (x<-.323 && abs(y)>.081))color=lemon;
  if(y<-.116 && skinSection>.5) color=mix(vec3(.317,.55,.951),ink,step(-.105,x));
  color=eye(color,(p.xy-vec2(.337,.057))/.044);
`,
});

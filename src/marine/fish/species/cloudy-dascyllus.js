import { reefResident, damselBody } from "../fish-families.js";

export const cloudyDascyllus = reefResident({
  name: "Cloudy dascyllus",
  scientificName: "Dascyllus carneus",
  gait: ["damsel", 0.074, 0.62, 0.159],
  build: damselBody(true, 0.234, 0.122, 0.022),
  length: 0.043,
  count: 10,
  sites: [1, 2, 3, 8, 20, 21, 22, 24, 25, 26, 27, 28, 29],
  reefRange: [3, 18],
  homeRadius: 0.72,
  cruiseSpeed: 0.117,
  hovering: true,
  paint: `
  color=ivory;
  if(x>.209)color=mix(vec3(.513,.531,.552),azure,freckles(p.xy*33.,.193));
  color=mix(color,ink,spot(.038,abs(x-.155+.133*y)));
  if(abs(y)>.183&&skinSection>.5)color=ink;
  color=eye(color,(p.xy-vec2(.346,.058))/.046);
`,
});

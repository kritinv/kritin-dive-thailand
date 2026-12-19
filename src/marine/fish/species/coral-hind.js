import { reefResident, hindShape, hindFace } from "../fish-families.js";

export const coralHind = reefResident({
  name: "Coral hind",
  scientificName: "Cephalopholis miniata",
  gait: ["grouper", 0.076, 0.85, 0.162],
  build: hindShape,
  length: 0.27,
  count: 1,
  sites: [0, 1, 2, 3, 4, 5, 20, 23, 24, 25, 26, 27],
  scarce: false,
  paint:
    `
  color=mix(vec3(.991,.403,.116),vec3(.739,.184,.108),smoothstep(-.14,.123,y));
  color+=.088*mottling(p.xy*12.);
  vec2 cell=p.xy*vec2(28.,29.)+.17*vec2(sin(33.*y),cos(21.*x));
  color=mix(color,vec3(.161,.343,.472),freckles(cell,.235));
  color=mix(color,vec3(.456,.811,.99),freckles(cell,.167));
` + hindFace,
});

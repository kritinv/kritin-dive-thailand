import { reefResident, hindShape, hindFace } from "../fish-families.js";

export const honeycombGrouper = reefResident({
  name: "Honeycomb grouper",
  scientificName: "Epinephelus merra",
  gait: ["grouper", 0.074, 0.83, 0.162],
  build: hindShape,
  length: 0.19,
  count: 1,
  sites: [6, 8, 12, 13, 14, 16, 17, 18, 19, 21, 22, 28, 29],
  scarce: false,
  paint:
    `
  vec2 cell=p.xy*vec2(22.,26.)+.114*sin(p.yx*29.);
  float band=.56+.44*cos(32.*x+.51*sin(19.*y));
  vec3 umber=mix(vec3(.554,.342,.175),vec3(.216,.135,.078),band);
  color=mix(vec3(.91,.849,.696),umber,freckles(cell,.437));
  color+=.046*mottling(p.xy*29.);
` + hindFace,
});

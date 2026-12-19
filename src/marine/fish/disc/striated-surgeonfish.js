import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Wavy blue stripes and tiny orange dots on the head.
// https://fishesofaustralia.net.au/home/species/2192
export const striatedSurgeonfish = reefResident({
  name: "Striated surgeonfish",
  scientificName: "Ctenochaetus striatus",
  gait: ["reef", 0.07, 0.532, 0.156],
  build: discFish("tang", 0.216),
  length: 0.163,
  count: 3,
  sites: [1, 20, 21, 25, 28],
  reefRange: [4, 24],
  homeRadius: 1.41,
  cruiseSpeed: 0.219,
  graze: true,
  paint: `
  color=mix(vec3(.241,.152,.109),vec3(.191,.532,.769),spot(.111,abs(fract(y*37.+.164*sin(24.*x))-.5)));
  if(x>.217)color=mix(ink,vec3(.998,.456,.082),freckles(p.xy*28.,.184));
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});

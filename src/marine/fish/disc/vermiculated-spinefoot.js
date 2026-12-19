import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Brown winding lines on a pale green flank, spotted tail.
// https://fishesofaustralia.net.au/home/species/1888
export const vermiculatedSpinefoot = reefResident({
  name: "Vermiculated spinefoot",
  scientificName: "Siganus vermiculatus",
  gait: ["reef", 0.072, 0.526, 0.156],
  build: discFish("rabbit", 0.204),
  length: 0.258,
  count: 4,
  sites: [8, 15, 17, 20, 29],
  reefRange: [2, 14],
  homeRadius: 2.41,
  cruiseSpeed: 0.244,
  graze: true,
  paint: `
  float maze=y*29.+.312*sin(x*57.+sin(y*37.))+.185*sin(y*72.+31.*x);
  color=mix(vec3(.759,.858,.71),vec3(.338,.244,.102),spot(.169,abs(fract(maze)-.5)));
  if(x<-.337)color=mix(ivory,ink,freckles(p.xy*19.,.168));
  color=eye(color,(p.xy-vec2(.301,.049))/.028);
`,
});

import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Curved black lines on pale blue, yellow around the edge.
// https://fishesofaustralia.net.au/home/species/2388
export const scrawledButterflyfish = reefResident({
  name: "Scrawled butterflyfish",
  scientificName: "Chaetodon meyeri",
  gait: ["reef", 0.065, 0.56, 0.141],
  build: discFish("butterfly", 0.27),
  length: 0.166,
  count: 2,
  sites: [24, 25, 28],
  reefRange: [4, 18],
  homeRadius: 1.37,
  cruiseSpeed: 0.172,
  graze: true,
  paint: `
  float arc=x-.063*cos(16.*y);
  color=mix(vec3(.75,.93,.993),ink,spot(.118,abs(fract(arc*9.)-.5)));
  if(x<-.266||skinSection>.5)color=lemon;
  color=mix(color,ink,spot(0.041,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

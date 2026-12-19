import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Rows of dots on golden flanks and a blue forehead.
// https://fishesofaustralia.net.au/Home/species/2399
export const dottedButterflyfish = reefResident({
  name: "Dotted butterflyfish",
  scientificName: "Chaetodon semeion",
  gait: ["reef", 0.069, 0.554, 0.141],
  build: discFish("butterfly", 0.258),
  length: 0.19,
  count: 2,
  sites: [25, 29],
  reefRange: [3, 17],
  homeRadius: 1.81,
  cruiseSpeed: 0.213,
  graze: true,
  paint: `
  color=vec3(1.,.723,.061);
  if(x<.195)color=mix(color,vec3(.28,.18,.109),freckles(vec2(x,y+.113*x)*19.,.145));
  if(x>.235&&y>.12)color=azure;
  if(x<-.287&&x>-.334)color=ink;
  color=mix(color,ink,spot(0.056,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Yellow belly grading into blue-grey and a gold-edged blue tail.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/acanthuridae/13.html
export const sleekUnicornfish = reefResident({
  name: "Sleek unicornfish",
  scientificName: "Naso hexacanthus",
  gait: ["reef", 0.087, 0.472, 0.156],
  build: discFish("tang", 0.157),
  length: 0.39,
  count: 4,
  sites: [2, 4, 5],
  reefRange: [9, 33],
  homeRadius: 3.88,
  cruiseSpeed: 0.406,
  graze: false,
  paint: `
  color=mix(vec3(.861,.744,.393),vec3(.291,.424,.526),smoothstep(-.171,.012,y));
  color=mix(color,ink,.72*spot(.011,abs(x-.219-1.26*y*y)));
  if(x<-.326)color=mix(azure,vec3(.698,.487,.142),smoothstep(.383,.466,-x));
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});

import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Dark brown body with white tail and rear dorsal spot.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/acanthuridae/06.html
export const nightSurgeonfish = reefResident({
  name: "Night surgeonfish",
  scientificName: "Acanthurus thompsoni",
  gait: ["reef", 0.078, 0.487, 0.156],
  build: discFish("tang", 0.186),
  length: 0.212,
  count: 4,
  sites: [2, 3, 4, 5],
  reefRange: [8, 32],
  homeRadius: 3.07,
  cruiseSpeed: 0.309,
  graze: false,
  paint: `
  color=mix(vec3(.329,.241,.195),ink,smoothstep(-.127,.24,y));
  color=mix(color,ink,spot(.026,min(length(p.xy-vec2(-.204,.111)),length(p.xy-vec2(.129,-.026)))));
  if(x<-.337)color=ivory;
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});

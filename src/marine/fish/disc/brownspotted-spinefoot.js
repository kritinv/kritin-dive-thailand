import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Dark russet spots on grey and white borders on rear fins.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/siganidae/06.html
export const brownspottedSpinefoot = reefResident({
  name: "Brownspotted spinefoot",
  scientificName: "Siganus stellatus",
  gait: ["reef", 0.073, 0.53, 0.156],
  build: discFish("rabbit", 0.211),
  length: 0.284,
  count: 2,
  sites: [2, 3, 21, 26, 38, 39],
  reefRange: [4, 19],
  homeRadius: 2.12,
  cruiseSpeed: 0.251,
  graze: true,
  paint: `
  color=mix(vec3(.647,.681,.676),vec3(.312,.158,.059),freckles(p.xy*19.+hueShift,.261));
  if(x<-.448||abs(y)>.207&&x<-.064)color=ivory;
  color=eye(color,(p.xy-vec2(.301,.049))/.028);
`,
});

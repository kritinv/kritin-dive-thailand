import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Dark posterior, white chest, dark face stripe and scarlet dorsal rim.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/siganidae/04.html
export const magnificentFoxface = reefResident({
  name: "Magnificent foxface",
  scientificName: "Siganus magnificus",
  gait: ["reef", 0.071, 0.534, 0.156],
  build: discFish("rabbit", 0.22),
  length: 0.204,
  count: 2,
  sites: [0, 4, 5, 8, 22],
  reefRange: [5, 24],
  homeRadius: 1.96,
  cruiseSpeed: 0.236,
  graze: true,
  paint: `
  color=mix(ivory,ink,smoothstep(.02,.19,y-x+.064));
  color=mix(color,ink,spot(.059,abs(x-.347+.552*y)));
  if(y>.194&&skinSection>.5)color=vec3(.936,.15,.092);
  if(x<-.341)color=lemon;
  color=eye(color,(p.xy-vec2(.301,.049))/.028);
`,
});

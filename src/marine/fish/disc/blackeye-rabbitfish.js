import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Golden body with brown freckles and a dark patch around the eye.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/siganidae/05.html
export const blackeyeRabbitfish = reefResident({
  name: "Blackeye rabbitfish",
  scientificName: "Siganus puelloides",
  gait: ["reef", 0.071, 0.531, 0.156],
  build: discFish("rabbit", 0.214),
  length: 0.221,
  count: 2,
  sites: [1, 24, 25, 27],
  reefRange: [5, 25],
  homeRadius: 1.87,
  cruiseSpeed: 0.229,
  graze: true,
  paint: `
  color=mix(vec3(.99,.83,.342),vec3(.557,.354,.135),smoothstep(-.119,.186,y));
  color=mix(color,vec3(.34,.169,.051),freckles(p.xy*27.,.153));
  color=mix(color,ink,spot(.065,length(p.xy-vec2(.301,.049))));
  color=eye(color,(p.xy-vec2(.301,.049))/.028);
`,
});

import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Oblique lines below a dark back, yellow fins and anal blotch.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/chaetodontidae/11.html
export const blackbackButterflyfish = reefResident({
  name: "Blackback butterflyfish",
  scientificName: "Chaetodon melannotus",
  gait: ["reef", 0.065, 0.548, 0.141],
  build: discFish("butterfly", 0.246),
  length: 0.123,
  count: 2,
  sites: [2, 8, 21, 25, 29],
  reefRange: [3, 19],
  homeRadius: 1.28,
  cruiseSpeed: 0.175,
  graze: true,
  paint: `
  color=mix(ivory,ink,spot(.078,abs(fract((y+.72*x)*17.)-.5)));
  color*=1.-.81*smoothstep(.091,.17,y+.14*x);
  if(x<-.32||skinSection>.5)color=lemon;
  color=mix(color,ink,spot(.048,length(p.xy-vec2(-.104,-.148))));
  color=mix(color,ink,spot(0.034,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

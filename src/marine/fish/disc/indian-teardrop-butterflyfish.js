import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// A large upper flank spot and fine dark rear border on a yellow body.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/chaetodontidae/07.html
export const indianTeardropButterflyfish = reefResident({
  name: "Indian teardrop butterflyfish",
  scientificName: "Chaetodon interruptus",
  gait: ["reef", 0.066, 0.553, 0.141],
  build: discFish("butterfly", 0.256),
  length: 0.162,
  count: 2,
  sites: [0, 1, 2, 24],
  reefRange: [3, 20],
  homeRadius: 1.36,
  cruiseSpeed: 0.18,
  graze: true,
  paint: `
  color=lemon;
  color=mix(color,ink,spot(.075,length((p.xy-vec2(-.042,.106))*vec2(1.16,1.))));
  color=mix(color,ink,spot(.012,abs(x+.288-.91*y*y)));
  if(x<-.342)color=ivory;
  color=mix(color,ink,spot(0.019,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

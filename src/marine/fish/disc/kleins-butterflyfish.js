import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Pale vertical bars on a honey-brown body and black pelvic fins.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/chaetodontidae/08.html
export const kleinsButterflyfish = reefResident({
  name: "Klein’s butterflyfish",
  scientificName: "Chaetodon kleinii",
  gait: ["reef", 0.067, 0.517, 0.141],
  build: discFish("butterfly", 0.245),
  length: 0.11,
  count: 3,
  sites: [0, 4, 5, 23, 26, 27],
  reefRange: [5, 27],
  homeRadius: 1.63,
  cruiseSpeed: 0.187,
  graze: false,
  paint: `
  color=mix(vec3(.68,.428,.167),ivory,.87*spot(.069,min(abs(x-.203),abs(x+.039))));
  if(x<-.32)color=lemon;
  if(skinSection>1.5&&y<-.14)color=ink;
  color=mix(color,ink,spot(0.049,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

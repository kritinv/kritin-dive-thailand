import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Opposing diagonal lines and a broad black rear panel.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/chaetodontidae/04.html
export const indianVagabondButterflyfish = reefResident({
  name: "Indian vagabond butterflyfish",
  scientificName: "Chaetodon decussatus",
  gait: ["reef", 0.068, 0.551, 0.141],
  build: discFish("butterfly", 0.252),
  length: 0.155,
  count: 2,
  sites: [0, 2, 8, 21, 24, 28],
  reefRange: [4, 21],
  homeRadius: 1.54,
  cruiseSpeed: 0.197,
  graze: true,
  paint: `
  color=mix(ivory,ink,spot(.085,abs(fract((x-abs(y))*13.)-.5)));
  if(x<-.191+.74*y*y)color=ink;
  if(x<-.33)color=mix(lemon,ink,spot(.021,abs(x+.413)));
  color=mix(color,ink,spot(0.047,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

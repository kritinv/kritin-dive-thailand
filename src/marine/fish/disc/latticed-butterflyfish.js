import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Dark lattice on lemon yellow with a band across the tail.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/chaetodontidae/14.html
export const latticedButterflyfish = reefResident({
  name: "Latticed butterflyfish",
  scientificName: "Chaetodon rafflesii",
  gait: ["reef", 0.065, 0.55, 0.141],
  build: discFish("butterfly", 0.25),
  length: 0.128,
  count: 2,
  sites: [20, 21, 28, 29],
  reefRange: [2, 15],
  homeRadius: 1.31,
  cruiseSpeed: 0.17,
  graze: true,
  paint: `
  vec2 grid=abs(fract(vec2(y+x,y-x)*13.)-.5);
  color=mix(lemon,ink,.42*spot(.076,min(grid.x,grid.y)));
  if(x<-.315)color=mix(lemon,ink,spot(.021,abs(x+.416)));
  if(skinSection>.5&&x<-.136&&y>.11)color=ink;
  color=mix(color,ink,spot(0.038,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

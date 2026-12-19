import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Fine dark freckles over pale yellow, black hem on the anal fin.
// https://fishesofaustralia.net.au/home/species/2378
export const speckledButterflyfish = reefResident({
  name: "Speckled butterflyfish",
  scientificName: "Chaetodon citrinellus",
  gait: ["reef", 0.063, 0.548, 0.141],
  build: discFish("butterfly", 0.247),
  length: 0.104,
  count: 2,
  sites: [8, 20, 25, 29],
  reefRange: [3, 15],
  homeRadius: 1.25,
  cruiseSpeed: 0.151,
  graze: true,
  paint: `
  color=mix(ivory,lemon,.29+.8*y);
  if(x<.228) color=mix(color,ink,freckles(p.xy*25.,.125));
  if(y<-.215+.71*x*x&&skinSection>.5) color=ink;
  color=mix(color,ink,spot(0.026,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

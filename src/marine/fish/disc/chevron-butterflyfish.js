import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Narrow body, dark chevrons and a black tail edged with yellow.
// https://fishesofaustralia.net.au/home/species/2402
export const chevronButterflyfish = reefResident({
  name: "Chevron butterflyfish",
  scientificName: "Chaetodon trifascialis",
  gait: ["reef", 0.063, 0.526, 0.141],
  build: discFish("butterfly", 0.203),
  length: 0.136,
  count: 1,
  sites: [1, 20, 25, 28, 29],
  reefRange: [2, 15],
  homeRadius: 0.88,
  cruiseSpeed: 0.147,
  graze: true,
  paint: `
  color=mix(ivory,ink,spot(.124,abs(fract((x-abs(y)*.67)*16.)-.5)));
  if(skinSection>.5)color=lemon;
  if(x<-.318)color=x<-.467?lemon:ink;
  color=mix(color,ink,spot(0.042,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

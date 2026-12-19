import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Blue arcs behind the gill, blue ring around a dark saddle.
// https://fishesofaustralia.net.au/home/species/2377
export const bennettsButterflyfish = reefResident({
  name: "Bennett’s butterflyfish",
  scientificName: "Chaetodon bennetti",
  gait: ["reef", 0.065, 0.56, 0.141],
  build: discFish("butterfly", 0.269),
  length: 0.151,
  count: 2,
  sites: [1, 25, 28, 38, 39],
  reefRange: [3, 19],
  homeRadius: 1.19,
  cruiseSpeed: 0.166,
  graze: true,
  paint: `
  color=lemon;
  float d=length(p.xy-vec2(-.099,.114));
  color=mix(color,azure,spot(.081,d));
  color=mix(color,ink,spot(.062,d));
  if(x>.005&&x<.23) color=mix(color,azure,spot(.009,abs(abs(x-.142-.93*y*y-.32*y)-.044)));
  color=mix(color,ink,spot(0.032,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

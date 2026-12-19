import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Purple-brown chevrons and an angled yellow stripe on the tail.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/chaetodontidae/15.html
export const triangleButterflyfish = reefResident({
  name: "Triangle butterflyfish",
  scientificName: "Chaetodon triangulum",
  gait: ["reef", 0.063, 0.566, 0.141],
  build: discFish("butterfly", 0.281),
  length: 0.122,
  count: 2,
  sites: [1, 21, 25, 28],
  reefRange: [3, 17],
  homeRadius: 1.11,
  cruiseSpeed: 0.152,
  graze: true,
  paint: `
  color=mix(ivory,vec3(.346,.212,.284),spot(.244,abs(fract((x-abs(y)*.76)*17.)-.5)));
  if(x>.145)color=mix(ivory,ink,spot(.019,abs(fract((x+.24*y)*10.)-.5)*.1));
  if(x<-.3)color=mix(ink,lemon,spot(.016,abs(x+.385+.63*abs(y))));
  color=mix(color,ink,spot(0.028,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

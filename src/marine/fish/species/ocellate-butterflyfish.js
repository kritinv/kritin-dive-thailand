import { discFish } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const ocellateButterflyfish = reefResident({
  name: "Ocellate butterflyfish",
  scientificName: "Parachaetodon ocellatus",
  gait: ["reef", 0.07, 0.61, 0.141],
  build: discFish("ocellate", 0.272),
  length: 0.149,
  count: 2,
  sites: [11, 13, 16, 17, 18, 19, 30, 31, 43],
  reefRange: [5, 23],
  homeRadius: 1.61,
  cruiseSpeed: 0.183,
  hovering: true,
  paint: `
  color=ivory;
  float bars=abs(fract((x-.306+.203*y)*6.62+.5)-.5);
  if(x>-.347&&x<.38)color=mix(color,vec3(.674,.432,.059),spot(.138,bars));
  float ocellus=length((p.xy-vec2(-.282,.022))*vec2(1.05,.87));
  color=mix(color,ivory,spot(.075,ocellus));
  color=mix(color,ink,spot(.054,ocellus));
  color=eye(color,(p.xy-vec2(.288,.069))/.036);
`,
});

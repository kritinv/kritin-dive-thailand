import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Yellow head with subtle blue-grey chevrons and orange fins.
// https://www.fishbase.org/summary/7794
export const yellowheadButterflyfish = reefResident({
  name: "Yellowhead butterflyfish",
  scientificName: "Chaetodon xanthocephalus",
  gait: ["reef", 0.068, 0.557, 0.141],
  build: discFish("butterfly", 0.264),
  length: 0.176,
  count: 2,
  sites: [0, 3, 24, 26],
  reefRange: [5, 22],
  homeRadius: 1.53,
  cruiseSpeed: 0.199,
  graze: true,
  paint: `
  color=mix(ivory,vec3(.44,.577,.679),spot(.106,abs(fract((x+abs(y)*.72)*17.)-.5)));
  color=mix(color,lemon,smoothstep(.147,.294,x));
  if(skinSection>.5||x<-.324)color=vec3(1.,.52,.112);
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

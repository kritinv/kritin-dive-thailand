import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// White-rimmed black saddle and blue lines on the lower flank.
// https://fishesofaustralia.net.au/home/species/2380
export const saddleButterflyfish = reefResident({
  name: "Saddle butterflyfish",
  scientificName: "Chaetodon ephippium",
  gait: ["reef", 0.069, 0.555, 0.141],
  build: discFish("butterfly", 0.26),
  length: 0.196,
  count: 2,
  sites: [1, 20, 27],
  reefRange: [3, 22],
  homeRadius: 1.85,
  cruiseSpeed: 0.208,
  graze: true,
  paint: `
  color=mix(lemon,ivory,smoothstep(-.22,-.068,y));
  if(y<.036)color=mix(color,azure,.75*spot(.103,abs(fract((y-.14*x)*25.)-.5)));
  float d=length((p.xy-vec2(-.125,.165))*vec2(.76,1.));
  color=mix(color,ivory,spot(.158,d));color=mix(color,ink,spot(.142,d));
  if(x<-.32)color=lemon;
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

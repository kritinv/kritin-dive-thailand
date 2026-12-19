import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Blue-grey pinstripes with a white ring at the tail base.
// https://fishesofaustralia.net.au/home/species/1022
export const ringtailSurgeonfish = reefResident({
  name: "Ringtail surgeonfish",
  scientificName: "Acanthurus blochii",
  gait: ["reef", 0.077, 0.531, 0.156],
  build: discFish("tang", 0.213),
  length: 0.301,
  count: 3,
  sites: [2, 3, 8, 26],
  reefRange: [4, 22],
  homeRadius: 2.26,
  cruiseSpeed: 0.295,
  graze: true,
  paint: `
  color=mix(vec3(.318,.291,.246),vec3(.434,.62,.689),spot(.105,abs(fract((y+.081*x*x)*31.)-.5)));
  color=mix(color,ivory,spot(.023,abs(x+.313)));
  if(x>.281)color=mix(color,lemon,spot(.014,abs(y-.057)));
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});

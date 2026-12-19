import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Twin black shoulder bars and blue-rimmed dark caudal spine.
// https://fishesofaustralia.net.au/home/species/4958
export const lieutenantSurgeonfish = reefResident({
  name: "Lieutenant surgeonfish",
  scientificName: "Acanthurus tennentii",
  gait: ["reef", 0.071, 0.538, 0.156],
  build: discFish("tang", 0.227),
  length: 0.221,
  count: 2,
  sites: [1, 21, 23, 25, 28],
  reefRange: [5, 25],
  homeRadius: 2.12,
  cruiseSpeed: 0.238,
  graze: true,
  paint: `
  color=vec3(.581,.463,.349);
  if(x>.045&&x<.225)color=mix(color,ink,spot(.016,abs(abs(y-.087+.117*x)-.026)));
  float ring=length((p.xy-vec2(-.278,.002))*vec2(.59,1.));
  color=mix(color,azure,spot(.035,ring));color=mix(color,ink,spot(.026,ring));
  if(x<-.403)color=ivory;
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});

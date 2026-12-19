import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Grey chevrons, dark eye mask and orange rear fins.
// https://fishesofaustralia.net.au/Home/species/4833
export const madagascarButterflyfish = reefResident({
  name: "Madagascar butterflyfish",
  scientificName: "Chaetodon madagaskariensis",
  gait: ["reef", 0.063, 0.549, 0.141],
  build: discFish("butterfly", 0.248),
  length: 0.121,
  count: 2,
  sites: [1, 2, 3, 26],
  reefRange: [6, 25],
  homeRadius: 1.27,
  cruiseSpeed: 0.153,
  graze: true,
  paint: `
  color=mix(ivory,vec3(.33,.294,.286),spot(.145,abs(fract((x+abs(y)*.67)*15.)-.5)));
  if(x<-.167+.89*y*y)color=vec3(1.,.45,.039);
  if(x<-.418)color=ivory;
  color=mix(color,ink,spot(0.056,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

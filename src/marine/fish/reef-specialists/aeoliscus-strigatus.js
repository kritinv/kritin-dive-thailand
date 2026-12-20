import { reefResident } from "../fish-families.js";
import { shrimpfish } from "./anatomy.js";

// https://fishesofaustralia.net.au/home/species/3163
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Coral shrimpfish",
  scientificName: "Aeoliscus strigatus",
  fieldMarks:
    "A silver blade held snout-down, with a long dark stripe leading up to the hinged spine.",
  length: 0.117,
  count: 12,
  sites: [2, 8, 20, 25, 28],
  reefRange: [3, 20],
  homeRadius: 0.97,
  cruiseSpeed: 0.102,
  build: shrimpfish,
  gait: ["boxfish", 0.011, 0.69, 0.058],
  hovering: true,
  paint: `
  float ridge=.014+.048*sin(6.9*(y+.097));
  color=mix(vec3(.926,.94,.881),vec3(.479,.586,.353),smoothstep(.014,.064,x-ridge));
  color=mix(color,vec3(.143,.157,.108),spot(.008,abs(x-ridge)));
  if(skinSection>1.5)color=mix(color,ivory,.54);
  color=eye(color,(p.xy-vec2(-.021,-.184))/.02);
`,
});

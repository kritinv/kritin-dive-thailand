import { reefResident } from "../fish-families.js";
import { gurnard } from "./anatomy.js";

// https://fishesofaustralia.net.au/home/species/4640
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Oriental flying gurnard",
  scientificName: "Dactyloptena orientalis",
  fieldMarks:
    "Wing-like fins fan out from an armoured head. Small amber dots lie between rippling blue lines across each wing.",
  length: 0.217,
  count: 1,
  sites: [8, 20, 22, 25, 28],
  reefRange: [6, 26],
  homeRadius: 1.47,
  cruiseSpeed: 0.168,
  build: gurnard,
  gait: ["reef", 0.084, 0.56, 0.46],
  graze: true,
  paint: `
  float dots=freckles(p.xz*vec2(10.,14.),.308);
  color=mix(vec3(.669,.606,.52),vec3(.278,.198,.11),dots);
  color=mix(color,vec3(.514,.389,.29),freckles(p.xz*vec2(10.,14.),.213));
  if(skinSection>1.5){
    float waves=abs(fract((z+.027*sin(32.*x))*11.)-.5);
    color=mix(vec3(.239,.239,.139),vec3(.849,.532,.182),freckles(p.xz*vec2(21.,18.),.224));
    color=mix(color,vec3(.101,.479,.981),spot(.076,waves));
  }
  color=eye(color,(p.xy-vec2(.379,.069))/.031);
`,
});

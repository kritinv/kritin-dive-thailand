import { reefResident } from "../fish-families.js";
import { clingfish } from "./anatomy.js";

// https://fishesofaustralia.net.au/home/species/4135
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Urchin clingfish",
  scientificName: "Diademichthys lineatus",
  fieldMarks:
    "A long narrow snout, cream stripes on a dark red body and a yellow mark at the tail root.",
  length: 0.042,
  count: 1,
  sites: [15, 17, 25, 28],
  reefRange: [3, 16],
  homeRadius: 0.32,
  cruiseSpeed: 0.043,
  build: clingfish,
  gait: ["reef", 0.058, 0.57, 0.102],
  hovering: true,
  paint: `
  color=vec3(.36,.105,.073);
  float stripe=abs(y-.013-.011*cos(x*9.-1.21));
  if(z<.014&&y>.019)stripe=0.;
  color=mix(color,vec3(1.,.89,.62),spot(.004,stripe));
  color=mix(color,lemon,spot(.012,length(p.xy-vec2(-.311,.003))));
  if(x<-.352)color=mix(ivory,vec3(.49,.15,.104),spot(.013,abs(x+.439-4.*y*y)));
  color=eye(color,(p.xy-vec2(.205,.03))/.022);
`,
});

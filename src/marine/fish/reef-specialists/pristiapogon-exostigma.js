import { schoolMember } from "../reef-schools/families.js";

// https://fishesofaustralia.net.au/home/species/3251
// Regional records and placement limits in docs/reef-specialists.md.
export default schoolMember({
  name: "Narrowstripe cardinalfish",
  scientificName: "Pristiapogon exostigma",
  fieldMarks:
    "A thin dark stripe narrows toward the tail. A separate black dot sits just above it near the tail base.",
  length: 0.083,
  count: 8,
  sites: [12, 13, 16, 18],
  reefRange: [5, 22],
  homeRadius: 1.04,
  cruiseSpeed: 0.115,
  kind: "cardinal",
  height: 0.126,
  stroke: 0.068,
  coast: 0.57,
  paint: `
  color=mix(vec3(.902,.884,.835),vec3(.741,.53,.412),smoothstep(-.111,.117,y));
  float edge=abs(y-.015*x-.008)-(.013+.021*x);
  if(!fin){
    color=mix(color,ivory,spot(.005,abs(edge)));
    color=mix(color,ink,1.-smoothstep(-.003,.003,edge));
    color=mix(color,ink,spot(.014,length(p.xy-vec2(-.274,.025))));
  }else if(y>.101)color=mix(color,ink,spot(.012,abs(x-.322+.87*y)));
`,
});

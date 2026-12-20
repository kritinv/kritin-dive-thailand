import { regionalFish } from "../regional/anatomy.js";

// https://fishesofaustralia.net.au/home/species/75
// Regional records and placement limits in docs/reef-specialists.md.
export default regionalFish({
  name: "Whitebarred goby",
  scientificName: "Amblygobius phalaena",
  fieldMarks:
    "Count five flank bars and look for a dark spot on the first dorsal and another above the tail base.",
  length: 0.117,
  count: 1,
  sites: [13, 15, 17],
  reefRange: [3, 15],
  homeRadius: 0.64,
  cruiseSpeed: 0.074,
  shape: "goby",
  proportions: [1.04, 1.07],
  stroke: [0.053, 0.75],
  body: "#938866",
  accent: "#493e35",
  mark: "plain",
  detail: `
  float bars=spot(.24,abs(fract((x+.34-.108*y)*8.)-.5));
  color=mix(baseTone,accentTone,.83*bars*(1.-smoothstep(.237,.264,x)));
  if(x>.236)color=mix(color,accentTone,spot(.011,abs(y-.045+.07*(x-.38))));
  color=mix(color,ivory,.86*freckles(p.xy*vec2(16.,23.),.134));
  color=mix(color,ink,spot(.023,length(p.xy-vec2(.15,.121))));
  color=mix(color,ink,spot(.018,length(p.xy-vec2(-.31,.021))));
`,
});

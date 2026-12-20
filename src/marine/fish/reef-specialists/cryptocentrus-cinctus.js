import { regionalFish } from "../regional/anatomy.js";

// https://fishesofaustralia.net.au/home/species/98
// Regional records and placement limits in docs/reef-specialists.md.
export default regionalFish({
  name: "Yellow watchman goby",
  scientificName: "Cryptocentrus cinctus",
  fieldMarks:
    "Pale blue pinpoints on the yellow cheeks and front fins, faint bars and a dark streak above the lip.",
  length: 0.081,
  count: 1,
  sites: [13, 15, 17, 19],
  reefRange: [3, 14],
  homeRadius: 0.47,
  cruiseSpeed: 0.061,
  shape: "goby",
  proportions: [1.13, 1.16],
  stroke: [0.062, 0.64],
  body: "#ffd538",
  accent: "#b06f22",
  mark: "plain",
  detail: `
  float bars=spot(.19,abs(fract(x*7.+.17*sin(y*23.))-.5));
  color=mix(baseTone,accentTone,.31*bars*(1.-smoothstep(.116,.194,x)));
  color=mix(color,vec3(.55,.92,1.),freckles(p.xy*vec2(22.,26.),.16)*smoothstep(.056,.208,x));
  if(x>.414)color=mix(color,vec3(.23,.12,.06),spot(.005,abs(y-.002+.11*(x-.43))));
`,
});

import { profile } from "./profile.js";

// Interconnected brown bars and lavender head lines. See docs/labrids.md.
export const bubblefinWrasse = profile({
  name: "Bubblefin wrasse",
  scientificName: "Halichoeres nigrescens",
  form: "rounded",
  height: 1.03,
  width: 1.04,
  stroke: [0.052, 0.556],
  length: 0.11,
  count: 2,
  sites: [13, 15, 17, 38, 39],
  reefRange: [2, 13],
  homeRadius: 1.24,
  cruiseSpeed: 0.228,
  graze: true,
  paint: `
  color=mix(ivory,vec3(.514,.776,.541),smoothstep(-.072,.101,y));
  if(x<.193)color=mix(color,vec3(.510,.278,.200),spot(.174,abs(fract(x*12.+.24*sin(51.*y))-.5)));
  else color=mix(color,vec3(.733,.541,.796),spot(.12,abs(fract(y*28.+x*9.)-.5)));
`,
});

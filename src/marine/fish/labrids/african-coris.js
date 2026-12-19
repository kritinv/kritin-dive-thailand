import { profile } from "./profile.js";

// Green face bands, dotted flanks and pale male bar. See docs/labrids.md.
export const africanCoris = profile({
  name: "African coris",
  scientificName: "Coris cuvieri",
  form: "rounded",
  height: 1.09,
  width: 1.24,
  stroke: [0.054, 0.558],
  length: 0.25,
  count: 1,
  sites: [0, 2, 3, 4, 24, 26, 27],
  reefRange: [4, 25],
  homeRadius: 2.47,
  cruiseSpeed: 0.319,
  graze: true,
  paint: `
  color=mix(vec3(.643,.278,.180),vec3(.439,.839,.624),freckles(p.xy*23.,.234));
  if(x>.192)color=mix(vec3(.686,.259,.141),vec3(.259,.788,.612),spot(.145,abs(fract(24.*(y+.26*x))-.5)));
  color=mix(color,vec3(.678,.890,.655),.77*spot(.035,abs(x+.094)));
`,
});

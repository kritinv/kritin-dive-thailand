import { profile } from "./profile.js";

// Broad vertical bands and pink facial markings. See docs/labrids.md.
export const barredThicklip = profile({
  name: "Barred thicklip",
  scientificName: "Hemigymnus fasciatus",
  form: "rounded",
  height: 1.72,
  width: 1.56,
  stroke: [0.057, 0.58],
  length: 0.29,
  count: 1,
  sites: [0, 2, 3, 8, 20, 22, 24, 25, 27, 28],
  reefRange: [4, 26],
  homeRadius: 2.18,
  cruiseSpeed: 0.28,
  graze: true,
  paint: `
  color=mix(vec3(.800,.867,.741),ink,spot(.226,abs(fract((x+.284)*9.43+.5)-.5)));
  if(x>.216)color=mix(vec3(.275,.486,.408),vec3(.914,.580,.612),spot(.019,abs(abs(y+.31*x-.072)-.049)));
  if(x<-.36||x>.45)color=lemon;
`,
});

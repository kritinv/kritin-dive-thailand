import { profile } from "./profile.js";

// Oblique black belt between plum and cream. See docs/labrids.md.
export const eclipseHogfish = profile({
  name: "Eclipse hogfish",
  scientificName: "Bodianus mesothorax",
  form: "rounded",
  height: 1.4,
  width: 1.26,
  stroke: [0.054, 0.569],
  length: 0.18,
  count: 1,
  sites: [1, 3, 8, 20, 21, 22, 24, 27, 29, 38, 39],
  reefRange: [4, 24],
  homeRadius: 1.71,
  cruiseSpeed: 0.26,
  graze: true,
  paint: `
  float belt=x+.58*y-.068;
  color=mix(vec3(.980,.945,.671),vec3(.388,.220,.329),smoothstep(-.06,.041,belt));
  color=mix(color,ink,spot(.041,abs(belt)));
  if(x<-.356)color=lemon;
`,
});

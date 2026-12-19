import { profile } from "./profile.js";

// Diagonal divide between the pale head and dark rear. See docs/labrids.md.
export const blackeyeThicklip = profile({
  name: "Blackeye thicklip",
  scientificName: "Hemigymnus melapterus",
  form: "rounded",
  height: 1.68,
  width: 1.57,
  stroke: [0.057, 0.579],
  length: 0.34,
  count: 1,
  sites: [6, 12, 13, 14, 16, 18, 38, 39],
  reefRange: [5, 25],
  homeRadius: 2.12,
  cruiseSpeed: 0.291,
  graze: true,
  paint: `
  color=mix(vec3(.145,.157,.129),vec3(.773,.859,.706),smoothstep(.014,.039,x-.49*y));
  if(x>.22)color=mix(color,vec3(.729,.408,.490),spot(.011,abs(abs(y+.32*x-.126)-.04)));
  if(x>.431)color=vec3(.886,.875,.620);
`,
});

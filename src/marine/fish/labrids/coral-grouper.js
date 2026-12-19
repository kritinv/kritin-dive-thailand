import { profile } from "./profile.js";

// Olive-grey body with dark saddles and small dark flecks. See docs/labrids.md.
export const coralGrouper = profile({
  name: "Coral grouper",
  scientificName: "Epinephelus corallicola",
  form: "hind",
  height: 1.11,
  width: 1.14,
  stroke: [0.077, 0.819],
  length: 0.34,
  count: 1,
  sites: [12, 13, 16, 17, 19],
  reefRange: [4, 24],
  homeRadius: 1.54,
  cruiseSpeed: 0.161,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(.686,.714,.639),vec3(.345,.380,.306),smoothstep(.018,.122,y+.066*cos(39.*x)));
  color=mix(color,vec3(.208,.227,.173),freckles(p.xy*22.,.163));
`,
});

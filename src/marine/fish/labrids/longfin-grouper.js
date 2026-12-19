import { profile } from "./profile.js";

// Close dark rounded blotches over cream. See docs/labrids.md.
export const longfinGrouper = profile({
  name: "Longfin grouper",
  scientificName: "Epinephelus quoyanus",
  form: "hind",
  height: 1.12,
  width: 1.19,
  stroke: [0.077, 0.82],
  length: 0.29,
  count: 1,
  sites: [13, 15, 16, 17, 19],
  reefRange: [3, 21],
  homeRadius: 1.52,
  cruiseSpeed: 0.149,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(.933,.878,.749),vec3(.286,.204,.161),freckles(p.xy*vec2(14.,12.),.379+min(.071,.62*y)));
  if(skinSection>1.5)color*=.67;
  if(x>.227)color=mix(color,vec3(.251,.157,.094),freckles(p.xy*27.,.253));
`,
});

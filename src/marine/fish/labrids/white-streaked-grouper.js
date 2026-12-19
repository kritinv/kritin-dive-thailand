import { profile } from "./profile.js";

// White marbling and fine pale streaks along the flanks. See docs/labrids.md.
export const whiteStreakedGrouper = profile({
  name: "White-streaked grouper",
  scientificName: "Epinephelus ongus",
  form: "hind",
  height: 1.12,
  width: 1.1,
  stroke: [0.077, 0.817],
  length: 0.27,
  count: 1,
  sites: [6, 12, 14, 16, 18, 19],
  reefRange: [5, 27],
  homeRadius: 1.46,
  cruiseSpeed: 0.154,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(.376,.294,.231),vec3(.631,.506,.400),.5+mottling(p.xy*12.));
  vec2 marbling=vec2(14.*x,31.*y+.46*sin(18.*x));
  color=mix(color,ivory,max(freckles(marbling,.249),smoothstep(.21,.425,mottling(p.xy*11.))));
`,
});

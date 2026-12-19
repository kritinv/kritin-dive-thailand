import { profile } from "./profile.js";

// Black spots at the pectoral, dorsal and anal fins. See docs/labrids.md.
export const axilspotHogfish = profile({
  name: "Axilspot hogfish",
  scientificName: "Bodianus axillaris",
  form: "rounded",
  height: 1.39,
  width: 1.3,
  stroke: [0.055, 0.569],
  length: 0.16,
  count: 1,
  sites: [1, 3, 4, 8, 22, 24, 25, 28],
  reefRange: [5, 31],
  homeRadius: 1.67,
  cruiseSpeed: 0.242,
  graze: true,
  paint: `
  color=mix(ivory,vec3(.569,.251,.196),smoothstep(-.156,.148,x+.39*y));
  float d=min(length(p.xy-vec2(.177,-.012)),length(vec2(x+.16,abs(y)-.118)));
  color=mix(color,ink,spot(.033,d));
`,
});

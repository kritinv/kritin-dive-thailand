import { profile } from "./profile.js";

// Green male with orange flecks and twin dark cheek marks. See docs/labrids.md.
export const pearlyWrasse = profile({
  name: "Pearly wrasse",
  scientificName: "Halichoeres margaritaceus",
  form: "rounded",
  height: 1.04,
  width: 1.12,
  stroke: [0.053, 0.556],
  length: 0.13,
  count: 2,
  sites: [13, 15, 16, 17],
  reefRange: [1, 12],
  homeRadius: 1.32,
  cruiseSpeed: 0.251,
  graze: true,
  paint: `
  color=mix(vec3(.682,.851,.576),vec3(.282,.533,.376),smoothstep(-.075,.08,y));
  color=mix(color,vec3(.922,.376,.200),freckles(p.xy*28.,.245));
  color=mix(color,ink,spot(.015,min(length(p.xy-vec2(.258,.049)),length(p.xy-vec2(.182,.052)))));
`,
});

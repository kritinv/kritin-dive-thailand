import { profile } from "./profile.js";

// Blue cheek dashes and longer streaks below the dorsal fin. See docs/labrids.md.
export const barcheekCoralTrout = profile({
  name: "Barcheek coral trout",
  scientificName: "Plectropomus maculatus",
  form: "hind",
  height: 0.95,
  width: 0.92,
  stroke: [0.076, 0.811],
  length: 0.44,
  count: 1,
  sites: [6, 13, 14, 16, 18, 19],
  reefRange: [5, 29],
  homeRadius: 2.29,
  cruiseSpeed: 0.236,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(.835,.459,.322),vec3(.565,.247,.224),.5+mottling(p.xy*6.));
  vec2 grid=(x>.211||y>.071)?vec2(12.,28.):vec2(25.,25.);
  color=mix(color,vec3(.314,.667,.890),freckles(p.xy*grid,.214));
`,
});

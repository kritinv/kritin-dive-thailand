import { profile } from "./profile.js";

// Orange-red body with evenly spaced blue dots and a blue eye ring. See docs/labrids.md.
export const commonCoralTrout = profile({
  name: "Common coral trout",
  scientificName: "Plectropomus leopardus",
  form: "hind",
  height: 0.92,
  width: 0.94,
  stroke: [0.075, 0.812],
  length: 0.49,
  count: 1,
  sites: [6, 12, 14, 16, 18],
  reefRange: [7, 33],
  homeRadius: 2.53,
  cruiseSpeed: 0.245,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(.937,.600,.337),vec3(.682,.224,.157),smoothstep(-.119,.097,y));
  color=mix(color,vec3(.333,.722,1.),freckles(p.xy*24.,.174)*smoothstep(-.119,-.058,y));
  color=mix(color,azure,spot(.041,length(p.xy-vec2(.334,.05))));
`,
});

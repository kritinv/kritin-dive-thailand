import { profile } from "./profile.js";

// Blue pinpoints and darker saddles on a russet base. See docs/labrids.md.
export const bluespottedHind = profile({
  name: "Bluespotted hind",
  scientificName: "Cephalopholis cyanostigma",
  form: "hind",
  height: 1.13,
  width: 1.05,
  stroke: [0.077, 0.816],
  length: 0.25,
  count: 1,
  sites: [6, 12, 13, 14, 16, 18, 19, 38, 39],
  reefRange: [5, 28],
  homeRadius: 1.26,
  cruiseSpeed: 0.156,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(.682,.408,.216),vec3(.443,.227,.153),smoothstep(-.12,.104,y+.044*cos(38.*x)));
  color=mix(color,vec3(.333,.667,.965),freckles(p.xy*31.,.156));
`,
});

import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Steinitz shrimpgoby",
  scientificName: "Amblyeleotris steinitzi",
  shape: "goby",
  proportions: [1.042, 1.037],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "bars5",
  detail: `
    color=mix(color,vec3(.89,.52,.23),.58*freckles(p.xy*vec2(19.,29.),.169));
  `,
  length: 0.08,
  count: 1,
  sites: [8, 14, 16, 19, 21, 28],
  reefRange: [3, 21],
  homeRadius: 0.63,
  cruiseSpeed: 0.087,
  stroke: [0.113, 0.589],
});

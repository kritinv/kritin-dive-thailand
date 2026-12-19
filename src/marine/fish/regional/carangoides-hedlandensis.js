import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/regional-fishes.md.
export default regionalFish({
  name: "Bumpnose trevally",
  scientificName: "Carangoides hedlandensis",
  shape: "jack",
  proportions: [0.951, 0.943],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "dots",
  detail: `
    color=mix(color,ink,spot(.015,length(p.xy-vec2(.239,.035))));
  `,
  length: 0.29,
  count: 7,
  sites: [2, 3, 9, 28],
  reefRange: [7, 33],
  homeRadius: 7.31,
  cruiseSpeed: 0.638,
  stroke: [0.082, 0.596],
});

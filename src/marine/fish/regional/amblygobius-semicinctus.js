import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Halfbarred goby",
  scientificName: "Amblygobius semicinctus",
  shape: "goby",
  proportions: [0.937, 1.007],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "bars7",
  detail: `
    color=mix(baseTone,color,smoothstep(-.013,.041,y));
  `,
  length: 0.09,
  count: 1,
  sites: [3, 21, 22],
  reefRange: [3, 22],
  homeRadius: 0.62,
  cruiseSpeed: 0.103,
  stroke: [0.108, 0.433],
});

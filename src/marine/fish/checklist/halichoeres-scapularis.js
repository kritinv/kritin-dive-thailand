import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Zigzag wrasse",
  scientificName: "Halichoeres scapularis",
  fieldMarks: "Black side stripe on mint",
  shape: "rounded",
  proportions: [0.955, 1.057],
  body: "#5bbdb2",
  accent: "#17151c",
  mark: "stripe",
  length: 0.14,
  count: 2,
  sites: [3, 8, 28],
  reefRange: [5, 23],
  homeRadius: 2.729,
  cruiseSpeed: 0.299,
  stroke: [0.084, 0.545],
});

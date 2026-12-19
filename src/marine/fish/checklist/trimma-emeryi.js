import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Emery’s pygmygoby",
  scientificName: "Trimma emeryi",
  fieldMarks: "Orange side stripe on peach",
  shape: "goby",
  proportions: [0.947, 0.927],
  body: "#e7b591",
  accent: "#e06d22",
  mark: "stripe",
  length: 0.02,
  count: 4,
  sites: [24, 26, 27],
  reefRange: [7, 29],
  homeRadius: 0.592,
  cruiseSpeed: 0.042,
  stroke: [0.067, 0.809],
});

import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/checklist.md.
export default regionalFish({
  name: "Barred flagtail",
  scientificName: "Kuhlia mugil",
  fieldMarks: "Black tail markings on silver",
  shape: "fusilier",
  proportions: [0.935, 1.08],
  body: "#b9c7ce",
  accent: "#17151c",
  mark: "fork",
  length: 0.16,
  count: 10,
  sites: [3, 24, 28, 29],
  reefRange: [3, 21],
  homeRadius: 2.308,
  cruiseSpeed: 0.307,
  stroke: [0.086, 0.553],
});

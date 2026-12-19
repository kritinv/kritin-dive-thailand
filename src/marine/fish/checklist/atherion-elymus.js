import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/checklist.md.
export default regionalFish({
  name: "Sand smelt",
  scientificName: "Atherion elymus",
  fieldMarks: "Silver side stripe on bluegray",
  shape: "fusilier",
  proportions: [0.848, 0.98],
  body: "#7195a1",
  accent: "#b9c7ce",
  mark: "stripe",
  length: 0.06,
  count: 34,
  sites: [0, 8, 20, 22],
  reefRange: [3, 21],
  homeRadius: 2.037,
  cruiseSpeed: 0.219,
  stroke: [0.081, 0.524],
});

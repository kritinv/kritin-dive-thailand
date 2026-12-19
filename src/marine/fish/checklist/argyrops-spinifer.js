import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/checklist.md.
export default regionalFish({
  name: "King soldier bream",
  scientificName: "Argyrops spinifer",
  fieldMarks: "Rose bars on shell",
  shape: "grunt",
  proportions: [1.023, 1.034],
  body: "#ddbfa8",
  accent: "#c7736b",
  mark: "bars4",
  length: 0.25,
  count: 2,
  sites: [8, 20, 28],
  reefRange: [5, 21],
  homeRadius: 2.671,
  cruiseSpeed: 0.378,
  stroke: [0.085, 0.537],
});

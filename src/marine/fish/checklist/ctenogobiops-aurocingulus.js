import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Goldbar shrimpgoby",
  scientificName: "Ctenogobiops aurocingulus",
  fieldMarks: "Bronze bars on white",
  shape: "goby",
  proportions: [1, 0.915],
  body: "#f8f4e7",
  accent: "#b2814e",
  mark: "bars6",
  length: 0.05,
  count: 2,
  sites: [21, 24, 25],
  reefRange: [5, 23],
  homeRadius: 0.627,
  cruiseSpeed: 0.073,
  stroke: [0.065, 0.782],
});

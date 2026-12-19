import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/checklist.md.
export default regionalFish({
  name: "Ornate shrimpgoby",
  scientificName: "Vanderhorstia ornatissima",
  fieldMarks: "Gold flecks on ice",
  shape: "goby",
  proportions: [0.989, 1.061],
  body: "#b3dae3",
  accent: "#d9a031",
  mark: "dots",
  length: 0.08,
  count: 2,
  sites: [8, 21, 24],
  reefRange: [5, 21],
  homeRadius: 0.802,
  cruiseSpeed: 0.086,
  stroke: [0.07, 0.783],
});

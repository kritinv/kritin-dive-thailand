import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Winterbottom’s pygmygoby",
  scientificName: "Trimma winterbottomi",
  fieldMarks: "Red side stripe on cream",
  shape: "goby",
  proportions: [1.019, 0.99],
  body: "#f2deb9",
  accent: "#cb3539",
  mark: "stripe",
  length: 0.02,
  count: 2,
  sites: [21, 23, 25],
  reefRange: [7, 27],
  homeRadius: 0.462,
  cruiseSpeed: 0.043,
  stroke: [0.07, 0.819],
});

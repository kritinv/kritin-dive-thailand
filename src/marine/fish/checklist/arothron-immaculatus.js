import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 43. See docs/checklist.md.
export default regionalFish({
  name: "Immaculate puffer",
  scientificName: "Arothron immaculatus",
  fieldMarks: "Cream underside on taupe",
  shape: "puffer",
  proportions: [1.05, 0.964],
  body: "#a5947a",
  accent: "#f2deb9",
  mark: "belly",
  length: 0.19,
  count: 1,
  sites: [8, 21, 28],
  reefRange: [4, 20],
  homeRadius: 1.721,
  cruiseSpeed: 0.17,
  stroke: [0.069, 0.694],
});

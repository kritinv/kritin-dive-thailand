import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/checklist.md.
export default regionalFish({
  name: "Vanikoro sweeper",
  scientificName: "Pempheris vanicolensis",
  fieldMarks: "Gold shading on copper",
  shape: "soldier",
  proportions: [0.973, 1.078],
  body: "#a06943",
  accent: "#d9a031",
  mark: "plain",
  length: 0.12,
  count: 21,
  sites: [0, 5, 21, 22, 38, 39],
  reefRange: [8, 26],
  homeRadius: 2.7,
  cruiseSpeed: 0.266,
  stroke: [0.089, 0.506],
});

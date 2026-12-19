import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Pale sand goby",
  scientificName: "Fusigobius pallidus",
  fieldMarks: "Ochre flecks on pearl",
  shape: "goby",
  proportions: [1.008, 1.022],
  body: "#d9d7c5",
  accent: "#c59046",
  mark: "dots",
  length: 0.05,
  count: 1,
  sites: [3, 26, 29],
  reefRange: [4, 23],
  homeRadius: 0.641,
  cruiseSpeed: 0.071,
  stroke: [0.066, 0.839],
});

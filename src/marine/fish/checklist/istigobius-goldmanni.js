import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Goldmann’s goby",
  scientificName: "Istigobius goldmanni",
  fieldMarks: "Olive flecks on silver",
  shape: "goby",
  proportions: [1.044, 1.021],
  body: "#b9c7ce",
  accent: "#787646",
  mark: "dots",
  length: 0.07,
  count: 2,
  sites: [8, 20, 26],
  reefRange: [4, 23],
  homeRadius: 0.581,
  cruiseSpeed: 0.086,
  stroke: [0.072, 0.795],
});

import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Island trevally",
  scientificName: "Carangoides orthogrammus",
  fieldMarks: "Gold spots on silver",
  shape: "jack",
  proportions: [0.999, 1.026],
  body: "#b9c7ce",
  accent: "#d9a031",
  mark: "spots",
  length: 0.4,
  count: 5,
  sites: [1, 5, 24],
  reefRange: [7, 30],
  homeRadius: 5.597,
  cruiseSpeed: 0.798,
  stroke: [0.102, 0.302],
});

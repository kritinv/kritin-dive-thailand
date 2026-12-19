import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/checklist.md.
export default regionalFish({
  name: "Humpnose bigeye bream",
  scientificName: "Monotaxis grandoculis",
  fieldMarks: "Bronze back on silver",
  shape: "bream",
  proportions: [0.947, 0.965],
  body: "#b9c7ce",
  accent: "#b2814e",
  mark: "back",
  length: 0.27,
  count: 8,
  sites: [1, 8, 22, 28],
  reefRange: [3, 21],
  homeRadius: 2.882,
  cruiseSpeed: 0.361,
  stroke: [0.085, 0.517],
});

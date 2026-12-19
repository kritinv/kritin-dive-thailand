import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Surge wrasse",
  scientificName: "Thalassoma purpureum",
  fieldMarks: "Coral bars on green",
  shape: "forked",
  proportions: [0.957, 0.961],
  body: "#4d9879",
  accent: "#e55c44",
  mark: "bars6",
  length: 0.3,
  count: 3,
  sites: [4, 8, 29],
  reefRange: [4, 19],
  homeRadius: 2.719,
  cruiseSpeed: 0.36,
  stroke: [0.083, 0.505],
});

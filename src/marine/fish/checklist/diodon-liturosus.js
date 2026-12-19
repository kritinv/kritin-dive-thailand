import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 43. See docs/checklist.md.
export default regionalFish({
  name: "Blackblotched porcupinefish",
  scientificName: "Diodon liturosus",
  fieldMarks: "Ink spots on taupe",
  shape: "puffer",
  proportions: [0.937, 1.048],
  body: "#a5947a",
  accent: "#182330",
  mark: "spots",
  length: 0.29,
  count: 1,
  sites: [20, 21, 24],
  reefRange: [7, 27],
  homeRadius: 1.961,
  cruiseSpeed: 0.232,
  stroke: [0.073, 0.705],
});

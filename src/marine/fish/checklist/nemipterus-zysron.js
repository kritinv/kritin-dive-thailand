import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/checklist.md.
export default regionalFish({
  name: "Slender threadfin bream",
  scientificName: "Nemipterus zysron",
  fieldMarks: "Pink stripes on pearl",
  shape: "bream",
  proportions: [0.958, 1.026],
  body: "#d9d7c5",
  accent: "#d67a85",
  mark: "stripes5",
  length: 0.15,
  count: 7,
  sites: [3, 8, 29],
  reefRange: [6, 23],
  homeRadius: 2.62,
  cruiseSpeed: 0.326,
  stroke: [0.082, 0.506],
});

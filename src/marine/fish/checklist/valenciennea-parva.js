import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Small sleeper goby",
  scientificName: "Valenciennea parva",
  fieldMarks: "Orange side stripe on silver",
  shape: "goby",
  proportions: [0.972, 0.968],
  body: "#b9c7ce",
  accent: "#e06d22",
  mark: "stripe",
  length: 0.07,
  count: 2,
  sites: [3, 8, 24],
  reefRange: [5, 23],
  homeRadius: 0.787,
  cruiseSpeed: 0.077,
  stroke: [0.069, 0.796],
});

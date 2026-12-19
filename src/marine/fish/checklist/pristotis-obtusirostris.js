import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Gulf damselfish",
  scientificName: "Pristotis obtusirostris",
  fieldMarks: "Gray back on silver",
  shape: "damsel",
  proportions: [0.989, 1.001],
  body: "#b9c7ce",
  accent: "#82868b",
  mark: "back",
  length: 0.09,
  count: 6,
  sites: [20, 24, 26],
  reefRange: [4, 21],
  homeRadius: 2.614,
  cruiseSpeed: 0.234,
  stroke: [0.081, 0.521],
});

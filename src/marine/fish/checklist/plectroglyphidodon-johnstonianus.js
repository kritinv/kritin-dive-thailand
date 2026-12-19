import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Johnston’s damsel",
  scientificName: "Plectroglyphidodon johnstonianus",
  fieldMarks: "Coal band on jade",
  shape: "damsel",
  proportions: [0.986, 1.057],
  body: "#357f6b",
  accent: "#262527",
  mark: "bar",
  length: 0.09,
  count: 1,
  sites: [24, 25, 29],
  reefRange: [5, 21],
  homeRadius: 2.179,
  cruiseSpeed: 0.268,
  stroke: [0.084, 0.513],
});

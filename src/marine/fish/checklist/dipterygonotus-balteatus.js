import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/checklist.md.
export default regionalFish({
  name: "Mottled fusilier",
  scientificName: "Dipterygonotus balteatus",
  fieldMarks: "Bronze side stripe on pale",
  shape: "fusilier",
  proportions: [0.957, 0.919],
  body: "#bdc3b2",
  accent: "#b2814e",
  mark: "stripe",
  length: 0.09,
  count: 25,
  sites: [0, 2, 3, 26],
  reefRange: [7, 30],
  homeRadius: 5.156,
  cruiseSpeed: 0.419,
  stroke: [0.109, 0.26],
});

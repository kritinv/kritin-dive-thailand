import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Violet demoiselle",
  scientificName: "Neopomacentrus violascens",
  fieldMarks: "Yellow tail on violet",
  shape: "damsel",
  proportions: [0.993, 1.019],
  body: "#925ca7",
  accent: "#f7d33e",
  mark: "tail",
  length: 0.08,
  count: 13,
  sites: [0, 3, 8, 24],
  reefRange: [6, 27],
  homeRadius: 2.546,
  cruiseSpeed: 0.232,
  stroke: [0.089, 0.515],
});

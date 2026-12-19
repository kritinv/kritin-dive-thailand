import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Talang queenfish",
  scientificName: "Scomberoides commersonianus",
  fieldMarks: "Charcoal spots on silver",
  shape: "fusilier",
  proportions: [0.872, 1.038],
  body: "#b9c7ce",
  accent: "#30343a",
  mark: "spots",
  length: 0.61,
  count: 3,
  sites: [0, 3, 4],
  reefRange: [8, 30],
  homeRadius: 5.988,
  cruiseSpeed: 1.056,
  stroke: [0.107, 0.285],
});

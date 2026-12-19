import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/checklist.md.
export default regionalFish({
  name: "Dusky frillgoby",
  scientificName: "Bathygobius fuscus",
  fieldMarks: "Brown mottling on charcoal",
  shape: "goby",
  proportions: [1.013, 0.97],
  body: "#30343a",
  accent: "#775439",
  mark: "cloud",
  length: 0.08,
  count: 1,
  sites: [20, 21, 29],
  reefRange: [4, 12],
  homeRadius: 0.844,
  cruiseSpeed: 0.075,
  stroke: [0.067, 0.807],
});

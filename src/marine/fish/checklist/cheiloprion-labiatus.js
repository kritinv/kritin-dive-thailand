import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/checklist.md.
export default regionalFish({
  name: "Biglip damselfish",
  scientificName: "Cheiloprion labiatus",
  fieldMarks: "Brown shading on charcoal",
  shape: "damsel",
  proportions: [1.041, 0.967],
  body: "#30343a",
  accent: "#775439",
  mark: "plain",
  length: 0.13,
  count: 2,
  sites: [1, 8, 22],
  reefRange: [3, 22],
  homeRadius: 2.109,
  cruiseSpeed: 0.285,
  stroke: [0.082, 0.487],
});

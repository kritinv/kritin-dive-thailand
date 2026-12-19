import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Blackfin shrimpgoby",
  scientificName: "Cryptocentrus melanopus",
  fieldMarks: "Charcoal fin edges on taupe",
  shape: "goby",
  proportions: [0.985, 0.98],
  body: "#a5947a",
  accent: "#30343a",
  mark: "rim",
  length: 0.09,
  count: 2,
  sites: [3, 8, 20],
  reefRange: [5, 20],
  homeRadius: 0.737,
  cruiseSpeed: 0.083,
  stroke: [0.069, 0.826],
});

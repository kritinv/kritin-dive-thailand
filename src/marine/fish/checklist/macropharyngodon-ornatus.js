import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Ornate leopard wrasse",
  scientificName: "Macropharyngodon ornatus",
  fieldMarks: "Coral mesh pattern on green",
  shape: "rounded",
  proportions: [1.058, 1.025],
  body: "#4d9879",
  accent: "#e55c44",
  mark: "honey",
  length: 0.1,
  count: 1,
  sites: [25, 26, 28],
  reefRange: [5, 21],
  homeRadius: 2.284,
  cruiseSpeed: 0.253,
  stroke: [0.081, 0.51],
});

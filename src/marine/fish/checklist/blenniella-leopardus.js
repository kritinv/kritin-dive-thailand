import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Leopard blenny",
  scientificName: "Blenniella leopardus",
  fieldMarks: "Brown spots on olive",
  shape: "blenny",
  proportions: [0.98, 1.013],
  body: "#787646",
  accent: "#775439",
  mark: "spots",
  length: 0.08,
  count: 1,
  sites: [25, 28, 29],
  reefRange: [2, 13],
  homeRadius: 0.581,
  cruiseSpeed: 0.089,
  stroke: [0.066, 0.856],
});

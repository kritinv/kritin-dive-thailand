import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Dusky blenny",
  scientificName: "Atrosalarias fuscus",
  fieldMarks: "Umber back on charcoal",
  shape: "blenny",
  proportions: [0.971, 0.912],
  body: "#30343a",
  accent: "#5c4535",
  mark: "back",
  length: 0.09,
  count: 1,
  sites: [8, 20, 21],
  reefRange: [3, 13],
  homeRadius: 0.886,
  cruiseSpeed: 0.082,
  stroke: [0.07, 0.851],
});

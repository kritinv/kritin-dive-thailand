import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Bigspot blenny",
  scientificName: "Crossosalarias macrospilus",
  fieldMarks: "Brown flank patch on beige",
  shape: "blenny",
  proportions: [0.961, 0.934],
  body: "#cdb790",
  accent: "#775439",
  mark: "spot",
  length: 0.06,
  count: 1,
  sites: [8, 25, 28],
  reefRange: [3, 12],
  homeRadius: 0.735,
  cruiseSpeed: 0.065,
  stroke: [0.07, 0.836],
});

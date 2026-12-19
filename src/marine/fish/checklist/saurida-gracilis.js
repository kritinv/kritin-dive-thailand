import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 22. See docs/checklist.md.
export default specimen({
  name: "Gracile lizardfish",
  scientificName: "Saurida gracilis",
  fieldMarks: "Brown mottling on beige",
  shape: "lizard",
  proportions: [1.073, 1],
  body: "#cdb790",
  accent: "#775439",
  mark: "cloud",
  length: 0.18,
  count: 1,
  sites: [20, 24, 26],
  reefRange: [6, 23],
  homeRadius: 0.952,
  cruiseSpeed: 0.129,
  stroke: [0.066, 0.836],
});

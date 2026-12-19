import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Floral fangblenny",
  scientificName: "Petroscirtes mitratus",
  fieldMarks: "Brown spots on olive",
  shape: "blenny",
  proportions: [0.968, 0.993],
  body: "#787646",
  accent: "#775439",
  mark: "spots",
  length: 0.06,
  count: 1,
  sites: [0, 20, 21],
  reefRange: [4, 19],
  homeRadius: 0.797,
  cruiseSpeed: 0.079,
  stroke: [0.071, 0.853],
});

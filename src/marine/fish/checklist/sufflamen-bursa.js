import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 42. See docs/checklist.md.
export default regionalFish({
  name: "Boomerang triggerfish",
  scientificName: "Sufflamen bursa",
  fieldMarks: "Umber shoulder band on beige",
  shape: "trigger",
  proportions: [0.972, 0.977],
  body: "#cdb790",
  accent: "#5c4535",
  mark: "collar",
  detail: "color*=1.-.68*spot(.02,abs(x-.116+.353*abs(y)));",
  length: 0.18,
  count: 1,
  sites: [20, 24, 28],
  reefRange: [5, 20],
  homeRadius: 2.044,
  cruiseSpeed: 0.168,
  stroke: [0.037, 0.71],
});

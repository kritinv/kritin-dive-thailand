import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 43. See docs/checklist.md.
export default specimen({
  name: "Spotted boxfish",
  scientificName: "Ostracion meleagris",
  fieldMarks: "White flecks on umber",
  shape: "box",
  proportions: [1.026, 1.048],
  body: "#5c4535",
  accent: "#f8f4e7",
  mark: "dots",
  length: 0.15,
  count: 1,
  sites: [20, 25, 28],
  reefRange: [4, 19],
  homeRadius: 1.623,
  cruiseSpeed: 0.173,
  stroke: [0.028, 0.689],
});

import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Bluestriped fangblenny",
  scientificName: "Plagiotremus rhinorhynchos",
  fieldMarks: "Azure stripes on black",
  shape: "blenny",
  proportions: [1.006, 0.999],
  body: "#17151c",
  accent: "#2696c9",
  mark: "stripes2",
  length: 0.09,
  count: 1,
  sites: [4, 21, 24],
  reefRange: [5, 20],
  homeRadius: 0.793,
  cruiseSpeed: 0.089,
  stroke: [0.071, 0.832],
});

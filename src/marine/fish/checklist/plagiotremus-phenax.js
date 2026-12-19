import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Mimic fangblenny",
  scientificName: "Plagiotremus phenax",
  fieldMarks: "Charcoal side stripe on amber",
  shape: "blenny",
  proportions: [0.986, 0.931],
  body: "#e59525",
  accent: "#30343a",
  mark: "stripe",
  length: 0.07,
  count: 1,
  sites: [3, 23, 24],
  reefRange: [3, 19],
  homeRadius: 0.777,
  cruiseSpeed: 0.086,
  stroke: [0.065, 0.806],
});

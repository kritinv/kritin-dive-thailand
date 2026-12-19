import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Dussumier’s blenny",
  scientificName: "Aspidontus dussumieri",
  fieldMarks: "Ink side stripe on bluegray",
  shape: "blenny",
  proportions: [0.92, 1.014],
  body: "#7195a1",
  accent: "#182330",
  mark: "stripe",
  length: 0.1,
  count: 1,
  sites: [8, 20, 23],
  reefRange: [5, 22],
  homeRadius: 0.697,
  cruiseSpeed: 0.086,
  stroke: [0.072, 0.831],
});

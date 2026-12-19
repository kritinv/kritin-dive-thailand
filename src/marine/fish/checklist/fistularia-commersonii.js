import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 25. See docs/checklist.md.
export default specimen({
  name: "Bluespotted cornetfish",
  scientificName: "Fistularia commersonii",
  fieldMarks:
    "A long narrow snout and a filament trailing between the tail lobes",
  shape: "cornet",
  proportions: [1.018, 0.998],
  body: "#82868b",
  accent: "#327dc0",
  mark: "dots",
  length: 0.78,
  count: 2,
  sites: [3, 4, 24],
  reefRange: [8, 28],
  homeRadius: 7.135,
  cruiseSpeed: 1.169,
  stroke: [0.109, 0.263],
});

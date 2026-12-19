import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Golden trevally",
  scientificName: "Gnathanodon speciosus",
  fieldMarks: "Young golden trevallies have dark bands crossing yellow flanks",
  shape: "jack",
  proportions: [1.004, 1.051],
  body: "#efc525",
  accent: "#182330",
  mark: "bars6",
  detail: "color=mix(color,ink,spot(.023,abs(x-.362-.086*y)));",
  length: 0.22,
  count: 4,
  sites: [1, 3, 28],
  reefRange: [5, 20],
  homeRadius: 2.199,
  cruiseSpeed: 0.349,
  stroke: [0.083, 0.507],
});

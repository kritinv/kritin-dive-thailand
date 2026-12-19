import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Spinecheek goby",
  scientificName: "Oplopomus oplopomus",
  fieldMarks: "Blue flecks on taupe",
  shape: "goby",
  proportions: [1.018, 1.033],
  body: "#a5947a",
  accent: "#327dc0",
  mark: "dots",
  length: 0.08,
  count: 1,
  sites: [8, 21, 26],
  reefRange: [5, 22],
  homeRadius: 0.676,
  cruiseSpeed: 0.077,
  stroke: [0.074, 0.787],
});

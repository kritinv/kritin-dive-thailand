import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/checklist.md.
export default regionalFish({
  name: "Sclater’s goby",
  scientificName: "Callogobius sclateri",
  fieldMarks: "Charcoal bars on taupe",
  shape: "goby",
  proportions: [0.957, 0.965],
  body: "#a5947a",
  accent: "#30343a",
  mark: "bars4",
  length: 0.04,
  count: 1,
  sites: [21, 25, 28],
  reefRange: [4, 12],
  homeRadius: 0.717,
  cruiseSpeed: 0.07,
  stroke: [0.068, 0.841],
});

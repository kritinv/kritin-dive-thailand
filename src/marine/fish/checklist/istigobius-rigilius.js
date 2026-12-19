import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Orange-spotted goby",
  scientificName: "Istigobius rigilius",
  fieldMarks: "Orange flecks on taupe",
  shape: "goby",
  proportions: [1.014, 0.966],
  body: "#a5947a",
  accent: "#e06d22",
  mark: "dots",
  length: 0.07,
  count: 1,
  sites: [8, 21, 26],
  reefRange: [5, 21],
  homeRadius: 0.597,
  cruiseSpeed: 0.075,
  stroke: [0.072, 0.827],
});

import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/checklist.md.
export default regionalFish({
  name: "Ladd’s goby",
  scientificName: "Bathygobius laddi",
  fieldMarks: "Umber bars on beige",
  shape: "goby",
  proportions: [1.043, 0.963],
  body: "#cdb790",
  accent: "#5c4535",
  mark: "bars4",
  length: 0.05,
  count: 1,
  sites: [25, 28, 29],
  reefRange: [3, 12],
  homeRadius: 0.738,
  cruiseSpeed: 0.07,
  stroke: [0.071, 0.842],
});

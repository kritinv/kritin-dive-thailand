import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/checklist.md.
export default regionalFish({
  name: "Zebra angelfish",
  scientificName: "Genicanthus caudovittatus",
  fieldMarks: "Black bars on white",
  shape: "angel",
  proportions: [0.978, 0.936],
  body: "#f8f4e7",
  accent: "#17151c",
  mark: "bars10",
  length: 0.15,
  count: 2,
  sites: [0, 21, 23],
  reefRange: [6, 27],
  homeRadius: 2.491,
  cruiseSpeed: 0.314,
  stroke: [0.08, 0.543],
});

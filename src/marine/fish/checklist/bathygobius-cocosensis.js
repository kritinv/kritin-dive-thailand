import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/checklist.md.
export default regionalFish({
  name: "Cocos goby",
  scientificName: "Bathygobius cocosensis",
  fieldMarks: "Umber mottling on taupe",
  shape: "goby",
  proportions: [1.031, 1.021],
  body: "#a5947a",
  accent: "#5c4535",
  mark: "cloud",
  length: 0.07,
  count: 1,
  sites: [8, 20, 25],
  reefRange: [2, 15],
  homeRadius: 0.596,
  cruiseSpeed: 0.074,
  stroke: [0.068, 0.781],
});

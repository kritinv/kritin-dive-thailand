import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Raggedfin parrotfish",
  scientificName: "Chlorurus rhakoura",
  fieldMarks: "Jade fin edges on mint",
  shape: "beaked",
  proportions: [1.053, 0.944],
  body: "#5bbdb2",
  accent: "#357f6b",
  mark: "rim",
  length: 0.39,
  count: 2,
  sites: [0, 20, 27],
  reefRange: [6, 26],
  homeRadius: 3.137,
  cruiseSpeed: 0.45,
  stroke: [0.083, 0.543],
});

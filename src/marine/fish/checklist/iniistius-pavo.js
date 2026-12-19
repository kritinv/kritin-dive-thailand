import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Peacock razorfish",
  scientificName: "Iniistius pavo",
  fieldMarks: "Coal flank patch on pearl",
  shape: "forked",
  proportions: [0.966, 1.038],
  body: "#d9d7c5",
  accent: "#262527",
  mark: "spot",
  length: 0.2,
  count: 1,
  sites: [8, 25, 26],
  reefRange: [5, 21],
  homeRadius: 2.201,
  cruiseSpeed: 0.32,
  stroke: [0.079, 0.537],
});

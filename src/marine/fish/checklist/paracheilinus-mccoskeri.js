import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "McCosker’s flasher wrasse",
  scientificName: "Paracheilinus mccoskeri",
  fieldMarks: "Blue stripes on coral",
  shape: "forked",
  proportions: [1.053, 1.007],
  body: "#e55c44",
  accent: "#327dc0",
  mark: "stripes3",
  length: 0.07,
  count: 7,
  sites: [21, 23, 25],
  reefRange: [6, 26],
  homeRadius: 1.924,
  cruiseSpeed: 0.249,
  stroke: [0.083, 0.492],
});

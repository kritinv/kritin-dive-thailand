import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Ringtail cardinalfish",
  scientificName: "Apogon aureus",
  fieldMarks: "Ink tail on amber",
  shape: "cardinal",
  proportions: [0.997, 0.967],
  body: "#e59525",
  accent: "#182330",
  mark: "tail",
  detail: "color=mix(color,ink,spot(.028,abs(x+.282)));",
  length: 0.1,
  count: 12,
  sites: [3, 24, 26, 27],
  reefRange: [6, 29],
  homeRadius: 1.624,
  cruiseSpeed: 0.167,
  stroke: [0.07, 0.681],
});

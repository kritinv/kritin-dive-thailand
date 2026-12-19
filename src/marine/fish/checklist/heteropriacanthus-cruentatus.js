import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 28. See docs/checklist.md.
export default regionalFish({
  name: "Glasseye",
  scientificName: "Heteropriacanthus cruentatus",
  fieldMarks: "Pink mottling on red",
  shape: "soldier",
  proportions: [1.063, 1.074],
  body: "#cb3539",
  accent: "#d67a85",
  mark: "cloud",
  length: 0.22,
  count: 3,
  sites: [0, 8, 25],
  reefRange: [8, 27],
  homeRadius: 2.182,
  cruiseSpeed: 0.316,
  stroke: [0.087, 0.522],
});

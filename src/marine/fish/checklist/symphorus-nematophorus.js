import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/checklist.md.
export default regionalFish({
  name: "Chinamanfish",
  scientificName: "Symphorus nematophorus",
  fieldMarks: "Rust mottling on red",
  shape: "snapper",
  proportions: [1.06, 0.995],
  body: "#cb3539",
  accent: "#b85f39",
  mark: "cloud",
  length: 0.47,
  count: 1,
  sites: [3, 5, 27],
  reefRange: [9, 30],
  homeRadius: 5.535,
  cruiseSpeed: 0.896,
  stroke: [0.109, 0.245],
});

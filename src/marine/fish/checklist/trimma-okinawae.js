import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Okinawa pygmygoby",
  scientificName: "Trimma okinawae",
  fieldMarks: "Pale underside on orange",
  shape: "goby",
  proportions: [1.047, 0.951],
  body: "#e06d22",
  accent: "#bdc3b2",
  mark: "belly",
  length: 0.03,
  count: 3,
  sites: [1, 5, 25],
  reefRange: [8, 27],
  homeRadius: 0.439,
  cruiseSpeed: 0.052,
  stroke: [0.063, 0.858],
});

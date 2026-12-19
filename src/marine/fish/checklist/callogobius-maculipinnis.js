import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/checklist.md.
export default regionalFish({
  name: "Spotted-fin flaphead goby",
  scientificName: "Callogobius maculipinnis",
  fieldMarks: "Brown mottling on sage",
  shape: "goby",
  proportions: [0.947, 1.027],
  body: "#809d8a",
  accent: "#775439",
  mark: "cloud",
  length: 0.07,
  count: 1,
  sites: [8, 28, 29],
  reefRange: [2, 14],
  homeRadius: 0.804,
  cruiseSpeed: 0.08,
  stroke: [0.072, 0.853],
});

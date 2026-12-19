import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 22. See docs/checklist.md.
export default regionalFish({
  name: "Silverstripe round herring",
  scientificName: "Spratelloides gracilis",
  fieldMarks: "White side stripe on gray",
  shape: "fusilier",
  proportions: [0.947, 1.017],
  body: "#82868b",
  accent: "#f8f4e7",
  mark: "stripe",
  length: 0.08,
  count: 32,
  sites: [1, 3, 4, 5],
  reefRange: [8, 28],
  homeRadius: 5.075,
  cruiseSpeed: 0.515,
  stroke: [0.101, 0.31],
});

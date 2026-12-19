import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Snubnose pompano",
  scientificName: "Trachinotus blochii",
  fieldMarks: "Amber fin edges on silver",
  shape: "jack",
  proportions: [1.048, 0.937],
  body: "#b9c7ce",
  accent: "#e59525",
  mark: "rim",
  length: 0.32,
  count: 5,
  sites: [24, 28, 29],
  reefRange: [5, 21],
  homeRadius: 2.949,
  cruiseSpeed: 0.361,
  stroke: [0.089, 0.507],
});

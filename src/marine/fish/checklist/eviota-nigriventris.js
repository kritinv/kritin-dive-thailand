import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Blackbelly dwarfgoby",
  scientificName: "Eviota nigriventris",
  fieldMarks: "Black underside on peach",
  shape: "goby",
  proportions: [1.041, 1.025],
  body: "#e7b591",
  accent: "#17151c",
  mark: "belly",
  length: 0.02,
  count: 2,
  sites: [1, 5, 27],
  reefRange: [7, 28],
  homeRadius: 0.629,
  cruiseSpeed: 0.046,
  stroke: [0.069, 0.83],
});

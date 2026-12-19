import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/checklist.md.
export default regionalFish({
  name: "Cryptic wrasse",
  scientificName: "Pteragogus cryptus",
  fieldMarks: "Umber mottling on sage",
  shape: "rounded",
  proportions: [1.061, 0.993],
  body: "#809d8a",
  accent: "#5c4535",
  mark: "cloud",
  length: 0.08,
  count: 1,
  sites: [1, 4, 25],
  reefRange: [4, 19],
  homeRadius: 2.246,
  cruiseSpeed: 0.236,
  stroke: [0.085, 0.512],
});

import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/regional-fishes.md.
export default regionalFish({
  name: "Whitefin trevally",
  scientificName: "Carangoides equula",
  shape: "jack",
  proportions: [1.017, 1.071],
  body: "#c8d6d6",
  accent: "#f5efe4",
  mark: "tail",
  detail: `
    if(skinSection>.5)color=ivory;
  `,
  length: 0.33,
  count: 6,
  sites: [0, 4, 8, 9],
  reefRange: [9, 25],
  homeRadius: 7.49,
  cruiseSpeed: 0.66,
  stroke: [0.082, 0.446],
});

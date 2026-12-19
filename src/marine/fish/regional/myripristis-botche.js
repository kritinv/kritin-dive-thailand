import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 24. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blacktip soldierfish",
  scientificName: "Myripristis botche",
  shape: "soldier",
  proportions: [0.977, 0.981],
  body: "#ce4739",
  accent: "#c8d6d6",
  mark: "collar",
  detail: `
    if(skinSection>.5&&abs(y)>.157)color=ink;
  `,
  length: 0.2,
  count: 4,
  sites: [0, 1, 8, 28],
  reefRange: [10, 28],
  homeRadius: 2.6,
  cruiseSpeed: 0.229,
  stroke: [0.075, 0.505],
});

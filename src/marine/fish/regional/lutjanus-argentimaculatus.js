import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Mangrove red snapper",
  scientificName: "Lutjanus argentimaculatus",
  shape: "snapper",
  proportions: [1.064, 1.001],
  body: "#ce4739",
  accent: "#835439",
  mark: "plain",
  length: 0.38,
  count: 3,
  sites: [2, 6, 12, 18, 21, 27, 38, 39],
  reefRange: [3, 27],
  homeRadius: 3.28,
  cruiseSpeed: 0.308,
  stroke: [0.074, 0.423],
});

import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Rustband parrotfish",
  scientificName: "Scarus russelii",
  shape: "beaked",
  proportions: [1.034, 1.022],
  body: "#5a9969",
  accent: "#28afbb",
  mark: "lines",
  length: 0.29,
  count: 3,
  sites: [0, 2, 24],
  reefRange: [3, 27],
  homeRadius: 3.18,
  cruiseSpeed: 0.267,
  stroke: [0.109, 0.474],
});

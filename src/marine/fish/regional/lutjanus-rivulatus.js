import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blubberlip snapper",
  scientificName: "Lutjanus rivulatus",
  shape: "snapper",
  proportions: [0.995, 0.933],
  body: "#835439",
  accent: "#28afbb",
  mark: "lines",
  length: 0.41,
  count: 3,
  sites: [0, 20, 21],
  reefRange: [3, 27],
  homeRadius: 3.75,
  cruiseSpeed: 0.411,
  stroke: [0.061, 0.629],
});

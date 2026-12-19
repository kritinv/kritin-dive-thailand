import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Roving coralgrouper",
  scientificName: "Plectropomus pessuliferus",
  shape: "hind",
  proportions: [1.083, 0.905],
  body: "#ce4739",
  accent: "#28afbb",
  mark: "dots",
  length: 0.49,
  count: 1,
  sites: [2, 9, 26],
  reefRange: [6, 29],
  homeRadius: 3.91,
  cruiseSpeed: 0.495,
  stroke: [0.109, 0.778],
});

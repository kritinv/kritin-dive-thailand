import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Redtail dottyback",
  scientificName: "Pseudochromis coccinicauda",
  shape: "basslet",
  proportions: [1.02, 1.075],
  body: "#835439",
  accent: "#ce4739",
  mark: "tail",
  length: 0.07,
  count: 1,
  sites: [25, 28, 29],
  reefRange: [3, 25],
  homeRadius: 1.34,
  cruiseSpeed: 0.099,
  stroke: [0.106, 0.408],
});

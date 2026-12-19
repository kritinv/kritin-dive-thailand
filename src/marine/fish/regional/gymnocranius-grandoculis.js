import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blue-lined large-eye bream",
  scientificName: "Gymnocranius grandoculis",
  shape: "bream",
  proportions: [1.006, 0.959],
  body: "#c8d6d6",
  accent: "#28afbb",
  mark: "lines",
  length: 0.33,
  count: 3,
  sites: [23, 24, 27],
  reefRange: [3, 27],
  homeRadius: 3.03,
  cruiseSpeed: 0.279,
  stroke: [0.104, 0.73],
});

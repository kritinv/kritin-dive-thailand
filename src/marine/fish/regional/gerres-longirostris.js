import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Longtail silverbiddy",
  scientificName: "Gerres longirostris",
  shape: "bream",
  proportions: [0.948, 0.985],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "bars6",
  length: 0.21,
  count: 7,
  sites: [2, 3, 4, 24],
  reefRange: [3, 27],
  homeRadius: 2.82,
  cruiseSpeed: 0.27,
  stroke: [0.078, 0.553],
});

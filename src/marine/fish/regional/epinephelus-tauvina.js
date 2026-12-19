import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Greasy grouper",
  scientificName: "Epinephelus tauvina",
  shape: "hind",
  proportions: [1.085, 0.917],
  body: "#918269",
  accent: "#835439",
  mark: "dots",
  length: 0.41,
  count: 1,
  sites: [23, 24, 25],
  reefRange: [10, 30],
  homeRadius: 3.74,
  cruiseSpeed: 0.422,
  stroke: [0.07, 0.508],
});

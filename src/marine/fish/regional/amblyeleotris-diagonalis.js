import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Diagonal shrimpgoby",
  scientificName: "Amblyeleotris diagonalis",
  shape: "goby",
  proportions: [1.097, 1.069],
  body: "#f5ead8",
  accent: "#835439",
  mark: "plain",
  detail: `
    color=mix(baseTone,accentTone,spot(.15,abs(fract((x-.82*y)*6.55)-.5)));
  `,
  length: 0.07,
  count: 1,
  sites: [5, 20, 21],
  reefRange: [3, 22],
  homeRadius: 0.74,
  cruiseSpeed: 0.068,
  stroke: [0.061, 0.434],
});

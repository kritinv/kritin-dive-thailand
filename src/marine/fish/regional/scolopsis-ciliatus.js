import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Saw-jawed monocle bream",
  scientificName: "Scolopsis ciliatus",
  shape: "bream",
  proportions: [1.014, 1.02],
  body: "#c8d6d6",
  accent: "#a88a4f",
  mark: "stripe",
  detail: `
    color=mix(color,ivory,spot(.009,abs(y-.054-.07*x)));
  `,
  length: 0.17,
  count: 2,
  sites: [6, 15, 17, 22, 23, 28, 38, 39],
  reefRange: [3, 27],
  homeRadius: 2.97,
  cruiseSpeed: 0.202,
  stroke: [0.074, 0.52],
});

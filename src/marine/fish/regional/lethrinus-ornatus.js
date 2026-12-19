import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Ornate emperor",
  scientificName: "Lethrinus ornatus",
  shape: "bream",
  proportions: [0.975, 0.947],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "stripes5",
  length: 0.27,
  count: 2,
  sites: [20, 25, 28, 38, 39],
  reefRange: [3, 27],
  homeRadius: 2.87,
  cruiseSpeed: 0.274,
  stroke: [0.08, 0.731],
});

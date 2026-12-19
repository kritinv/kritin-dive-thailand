import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/regional-fishes.md.
export default regionalFish({
  name: "Yellowstripe monocle bream",
  scientificName: "Scolopsis monogramma",
  shape: "bream",
  proportions: [0.968, 1.089],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "stripe",
  detail: `
    color=mix(color,ink,spot(.027,length(p.xy-vec2(.213,.128))));
  `,
  length: 0.21,
  count: 2,
  sites: [6, 18, 19, 22, 24, 25, 38, 39],
  reefRange: [3, 27],
  homeRadius: 3.06,
  cruiseSpeed: 0.239,
  stroke: [0.062, 0.611],
});

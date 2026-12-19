import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Yellow chromis",
  scientificName: "Chromis xouthos",
  shape: "damsel",
  proportions: [0.955, 1.034],
  body: "#c18f3f",
  accent: "#f1c528",
  mark: "tail",
  detail: `
    color=mix(color,lemon,.5*smoothstep(.03,.124,y));
  `,
  length: 0.08,
  count: 5,
  sites: [4, 20, 21, 28],
  reefRange: [3, 27],
  homeRadius: 2.64,
  cruiseSpeed: 0.181,
  stroke: [0.106, 0.556],
});

import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blacktip trevally",
  scientificName: "Caranx heberi",
  shape: "jack",
  proportions: [1.063, 0.975],
  body: "#c8d6d6",
  accent: "#f1c528",
  mark: "tail",
  detail: `
    if(x<-.34&&y>.051)color=mix(color,ink,smoothstep(.054,.107,y));
  `,
  length: 0.47,
  count: 8,
  sites: [3, 20, 25, 28],
  reefRange: [10, 29],
  homeRadius: 6.31,
  cruiseSpeed: 0.762,
  stroke: [0.095, 0.531],
});

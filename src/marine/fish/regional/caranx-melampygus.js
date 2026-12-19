import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/regional-fishes.md.
export default regionalFish({
  name: "Bluefin trevally",
  scientificName: "Caranx melampygus",
  shape: "jack",
  proportions: [0.94, 0.976],
  body: "#c8d6d6",
  accent: "#123291",
  mark: "dots",
  detail: `
    if(y<-.018)color=mix(color,ivory,.71);
    if(x<-.325||(skinSection>.5&&skinSection<1.5&&x<.135))color=azure;
  `,
  length: 0.48,
  count: 4,
  sites: [2, 9, 24, 26],
  reefRange: [6, 27],
  homeRadius: 7.42,
  cruiseSpeed: 0.943,
  stroke: [0.061, 0.64],
});

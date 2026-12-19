import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Cylindrical sandperch",
  scientificName: "Parapercis cylindrica",
  shape: "goby",
  proportions: [0.934, 0.936],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "bars8",
  detail: `
    color=mix(color,ink,spot(.025,length(p.xy-vec2(-.307,.022))));
  `,
  length: 0.12,
  count: 1,
  sites: [2, 5, 22],
  reefRange: [3, 17],
  homeRadius: 0.62,
  cruiseSpeed: 0.096,
  stroke: [0.111, 0.606],
});

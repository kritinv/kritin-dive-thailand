import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 37. See docs/regional-fishes.md.
export default regionalFish({
  name: "Threespot shrimpgoby",
  scientificName: "Amblyeleotris triguttatus",
  shape: "goby",
  proportions: [1.046, 0.922],
  body: "#f5ead8",
  accent: "#835439",
  mark: "bars4",
  detail: `
    if(x>.226)color=mix(color,vec3(.851,.37,.118),freckles(p.xy*vec2(22.,29.),.231));
  `,
  length: 0.07,
  count: 1,
  sites: [3, 21, 25],
  reefRange: [3, 19],
  homeRadius: 0.63,
  cruiseSpeed: 0.09,
  stroke: [0.067, 0.687],
});

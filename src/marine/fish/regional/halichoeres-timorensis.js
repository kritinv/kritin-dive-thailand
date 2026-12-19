import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 35. See docs/regional-fishes.md.
export default regionalFish({
  name: "Timor wrasse",
  scientificName: "Halichoeres timorensis",
  shape: "rounded",
  proportions: [1.078, 0.971],
  body: "#5a9969",
  accent: "#28afbb",
  mark: "lines",
  detail: `
    if(x>.18)color=mix(color,vec3(.941,.388,.126),spot(.112,abs(fract(y*33.+.8*sin(14.*x))-.5)));
  `,
  length: 0.13,
  count: 1,
  sites: [3, 5, 28],
  reefRange: [3, 25],
  homeRadius: 1.31,
  cruiseSpeed: 0.136,
  stroke: [0.102, 0.58],
});

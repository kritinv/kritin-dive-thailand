import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Vermiculate angelfish",
  scientificName: "Chaetodontoplus mesoleucus",
  shape: "angel",
  proportions: [0.989, 1.004],
  body: "#514b66",
  accent: "#c4bacc",
  mark: "lines",
  detail: `
    color=mix(color,ivory,smoothstep(-.09,.24,x));
    color=mix(color,ink,spot(.058,abs(x-.306-.17*y)));
    if(x>.401 || x<-.345)color=lemon;
    if(x>.467)color=azure;
  `,
  length: 0.15,
  count: 2,
  sites: [20, 28, 29],
  reefRange: [3, 27],
  homeRadius: 2.81,
  cruiseSpeed: 0.155,
  stroke: [0.07, 0.444],
});

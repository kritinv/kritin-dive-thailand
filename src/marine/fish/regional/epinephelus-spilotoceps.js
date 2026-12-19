import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Foursaddle grouper",
  scientificName: "Epinephelus spilotoceps",
  shape: "hind",
  proportions: [1.087, 1.088],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "honey",
  detail: `
    float saddle=spot(.054,abs(fract((x+.265)*7.)-.5)*.15);
    color=mix(color,ink,saddle*smoothstep(.053,.117,y-.1*x)*step(x,.228));
  `,
  length: 0.27,
  count: 1,
  sites: [2, 3, 5],
  reefRange: [8, 30],
  homeRadius: 2.87,
  cruiseSpeed: 0.248,
  stroke: [0.061, 0.681],
});

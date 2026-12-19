import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/regional-fishes.md.
export default regionalFish({
  name: "Spotcheek emperor",
  scientificName: "Lethrinus rubrioperculatus",
  shape: "bream",
  proportions: [0.979, 0.985],
  body: "#c8d6d6",
  accent: "#ce4739",
  mark: "plain",
  detail: `
    color=mix(color,accentTone,spot(.025,length(p.xy-vec2(.194,.069))));
  `,
  length: 0.28,
  count: 3,
  sites: [2, 5, 25],
  reefRange: [3, 27],
  homeRadius: 2.8,
  cruiseSpeed: 0.266,
  stroke: [0.088, 0.468],
});

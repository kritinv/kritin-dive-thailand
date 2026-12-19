import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 42. See docs/checklist.md.
export default regionalFish({
  name: "Bluechin triggerfish",
  scientificName: "Xanthichthys auromarginatus",
  fieldMarks: "Blue face on gray with gold fin edges",
  shape: "trigger",
  proportions: [0.959, 0.919],
  body: "#82868b",
  accent: "#327dc0",
  mark: "face",
  detail: "color=mix(color,vec3(0.851,0.627,0.192),step(.5,skinSection));",
  length: 0.21,
  count: 3,
  sites: [22, 24, 25],
  reefRange: [7, 29],
  homeRadius: 1.725,
  cruiseSpeed: 0.175,
  stroke: [0.032, 0.697],
});

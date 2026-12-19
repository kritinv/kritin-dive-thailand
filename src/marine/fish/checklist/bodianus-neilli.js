import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Bay of Bengal hogfish",
  scientificName: "Bodianus neilli",
  fieldMarks: "Lemon tail on red",
  shape: "forked",
  proportions: [1.036, 1.024],
  body: "#cb3539",
  accent: "#efc525",
  mark: "tail",
  detail: "color=mix(color,ink,spot(.086,length(p.xy-vec2(.014,.131))));",
  length: 0.19,
  count: 1,
  sites: [1, 5, 8],
  reefRange: [6, 29],
  homeRadius: 2.738,
  cruiseSpeed: 0.294,
  stroke: [0.078, 0.505],
});

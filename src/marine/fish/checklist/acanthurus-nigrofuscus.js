import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/checklist.md.
export default regionalFish({
  name: "Brown surgeonfish",
  scientificName: "Acanthurus nigrofuscus",
  fieldMarks: "Orange freckles clustered on a brown face",
  shape: "tang",
  proportions: [0.96, 1.081],
  body: "#5c4535",
  accent: "#e06d22",
  mark: "dots",
  detail: "if(x<.202)color=baseTone;",
  length: 0.16,
  count: 5,
  sites: [0, 20, 28],
  reefRange: [5, 22],
  homeRadius: 2.094,
  cruiseSpeed: 0.301,
  stroke: [0.088, 0.56],
});

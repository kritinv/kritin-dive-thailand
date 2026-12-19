import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 33. See docs/checklist.md.
export default specimen({
  name: "Coral hawkfish",
  scientificName: "Cirrhitichthys oxycephalus",
  fieldMarks: "Brown spots on cream",
  shape: "hawk",
  proportions: [1.07, 0.988],
  body: "#f2deb9",
  accent: "#775439",
  mark: "spots",
  length: 0.07,
  count: 1,
  sites: [21, 23, 28],
  reefRange: [5, 21],
  homeRadius: 0.706,
  cruiseSpeed: 0.076,
  stroke: [0.064, 0.846],
});

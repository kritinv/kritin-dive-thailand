import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 41. See docs/checklist.md.
export default specimen({
  name: "Narrow-barred Spanish mackerel",
  scientificName: "Scomberomorus commerson",
  fieldMarks: "Slate bars on silver",
  shape: "tuna",
  proportions: [0.993, 0.966],
  body: "#b9c7ce",
  accent: "#54647a",
  mark: "bars15",
  length: 0.78,
  count: 3,
  sites: [1, 4, 24],
  reefRange: [8, 28],
  homeRadius: 7.121,
  cruiseSpeed: 1.264,
  stroke: [0.107, 0.306],
});

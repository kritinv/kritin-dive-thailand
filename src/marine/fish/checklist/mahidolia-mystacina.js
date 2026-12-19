import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 39. See docs/checklist.md.
export default regionalFish({
  name: "Flagfin shrimpgoby",
  scientificName: "Mahidolia mystacina",
  fieldMarks: "Dark bars on beige",
  shape: "goby",
  proportions: [1.051, 0.941],
  body: "#cdb790",
  accent: "#302825",
  mark: "bars4",
  length: 0.07,
  count: 2,
  sites: [3, 25, 28],
  reefRange: [4, 21],
  homeRadius: 0.598,
  cruiseSpeed: 0.076,
  stroke: [0.07, 0.844],
});

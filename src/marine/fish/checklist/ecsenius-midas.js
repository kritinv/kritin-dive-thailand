import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Midas blenny",
  scientificName: "Ecsenius midas",
  fieldMarks: "Amber back on gold",
  shape: "blenny",
  proportions: [0.96, 1.03],
  body: "#d9a031",
  accent: "#e59525",
  mark: "back",
  detail: "if(skinSection>.5&&y>.093) color*=.42;",
  length: 0.1,
  count: 1,
  sites: [0, 3, 27],
  reefRange: [7, 28],
  homeRadius: 0.811,
  cruiseSpeed: 0.086,
  stroke: [0.072, 0.856],
});

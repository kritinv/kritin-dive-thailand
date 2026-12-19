import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 36. See docs/checklist.md.
export default specimen({
  name: "Bicolor blenny",
  scientificName: "Ecsenius bicolor",
  fieldMarks: "Dark front half with a bright orange rear",
  shape: "blenny",
  proportions: [0.935, 1.003],
  body: "#24324b",
  accent: "#e06d22",
  mark: "tail",
  detail: "color=mix(baseTone,accentTone,1.-smoothstep(-.12,.01,x+.21*y));",
  length: 0.08,
  count: 1,
  sites: [4, 21, 22],
  reefRange: [4, 22],
  homeRadius: 0.718,
  cruiseSpeed: 0.088,
  stroke: [0.067, 0.804],
});

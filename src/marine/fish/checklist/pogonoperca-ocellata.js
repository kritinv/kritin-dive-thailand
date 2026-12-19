import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/checklist.md.
export default regionalFish({
  name: "Bearded soapfish",
  scientificName: "Pogonoperca ocellata",
  fieldMarks: "Pearl flecks on umber with coal bars",
  shape: "hind",
  proportions: [1.043, 0.962],
  body: "#5c4535",
  accent: "#d9d7c5",
  mark: "dots",
  detail:
    "color=mix(color,vec3(0.149,0.145,0.153),spot(.163,abs(fract(x*5.67)-.5)));",
  length: 0.24,
  count: 1,
  sites: [0, 5, 25],
  reefRange: [8, 26],
  homeRadius: 3.065,
  cruiseSpeed: 0.321,
  stroke: [0.082, 0.492],
});

import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 41. See docs/checklist.md.
export default regionalFish({
  name: "Indian mackerel",
  scientificName: "Rastrelliger kanagurta",
  fieldMarks: "Teal back on silver with coal stripes",
  shape: "fusilier",
  proportions: [0.942, 0.967],
  body: "#b9c7ce",
  accent: "#377979",
  mark: "back",
  detail:
    "color=mix(color,vec3(0.149,0.145,0.153),spot(.138,abs(fract(y*15.-.57*x)-.5)));",
  length: 0.2,
  count: 19,
  sites: [1, 3, 5, 24],
  reefRange: [9, 29],
  homeRadius: 5.426,
  cruiseSpeed: 0.602,
  stroke: [0.109, 0.268],
});

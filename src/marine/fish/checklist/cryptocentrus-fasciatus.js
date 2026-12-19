import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 38. See docs/checklist.md.
export default regionalFish({
  name: "Y-bar shrimpgoby",
  scientificName: "Cryptocentrus fasciatus",
  fieldMarks: "Chocolate bars on beige",
  shape: "goby",
  proportions: [0.936, 1.067],
  body: "#cdb790",
  accent: "#51322a",
  mark: "bars5",
  detail:
    "color=mix(color,accentTone,spot(.017,abs(abs(x-.015)-.45*max(0.,y))));",
  length: 0.1,
  count: 2,
  sites: [24, 26, 29],
  reefRange: [4, 20],
  homeRadius: 0.67,
  cruiseSpeed: 0.093,
  stroke: [0.07, 0.854],
});

import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/checklist.md.
export default regionalFish({
  name: "Exquisite fairy wrasse",
  scientificName: "Cirrhilabrus exquisitus",
  fieldMarks: "Coral face on mint with blue fine lines",
  shape: "forked",
  proportions: [1.053, 1.063],
  body: "#5bbdb2",
  accent: "#e55c44",
  mark: "face",
  detail:
    "color=mix(color,vec3(0.196,0.490,0.753),spot(.121,abs(fract(y*29.+.27*sin(15.*x))-.5)));",
  length: 0.1,
  count: 6,
  sites: [0, 22, 23],
  reefRange: [6, 26],
  homeRadius: 2.496,
  cruiseSpeed: 0.274,
  stroke: [0.084, 0.553],
});

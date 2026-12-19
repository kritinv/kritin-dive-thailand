import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 31. See docs/checklist.md.
export default regionalFish({
  name: "Delagoa threadfin bream",
  scientificName: "Nemipterus bipunctatus",
  fieldMarks: "Pink back on pearl with yellow fine lines",
  shape: "bream",
  proportions: [1.013, 1.017],
  body: "#d9d7c5",
  accent: "#d67a85",
  mark: "back",
  detail:
    "color=mix(color,vec3(0.969,0.827,0.243),spot(.121,abs(fract(y*29.+.27*sin(15.*x))-.5)));",
  length: 0.17,
  count: 6,
  sites: [25, 28, 29],
  reefRange: [4, 22],
  homeRadius: 2.181,
  cruiseSpeed: 0.294,
  stroke: [0.084, 0.501],
});

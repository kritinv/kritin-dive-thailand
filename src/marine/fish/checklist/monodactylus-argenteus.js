import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 32. See docs/checklist.md.
export default regionalFish({
  name: "Silver moony",
  scientificName: "Monodactylus argenteus",
  fieldMarks: "Black shoulder band on silver with yellow fin edges",
  shape: "damsel",
  proportions: [1.056, 1.054],
  body: "#b9c7ce",
  accent: "#17151c",
  mark: "collar",
  detail: "color=mix(color,vec3(0.969,0.827,0.243),step(.5,skinSection));",
  length: 0.12,
  count: 8,
  sites: [3, 8, 20, 25],
  reefRange: [3, 20],
  homeRadius: 1.939,
  cruiseSpeed: 0.265,
  stroke: [0.078, 0.532],
});

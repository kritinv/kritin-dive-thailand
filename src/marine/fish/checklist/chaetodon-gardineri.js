import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/checklist.md.
export default regionalFish({
  name: "Gardiner’s butterflyfish",
  scientificName: "Chaetodon gardineri",
  fieldMarks: "Gold fine lines on beige with black shoulder band",
  shape: "butterfly",
  proportions: [0.995, 1.056],
  body: "#cdb790",
  accent: "#d9a031",
  mark: "lines",
  detail:
    "color=mix(color,vec3(0.090,0.082,0.110),spot(.033,abs(x-.227+.4*y)));",
  length: 0.12,
  count: 2,
  sites: [0, 21, 23],
  reefRange: [6, 28],
  homeRadius: 2.665,
  cruiseSpeed: 0.28,
  stroke: [0.087, 0.499],
});

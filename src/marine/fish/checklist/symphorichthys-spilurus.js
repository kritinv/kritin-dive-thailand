import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 30. See docs/checklist.md.
export default regionalFish({
  name: "Sailfin snapper",
  scientificName: "Symphorichthys spilurus",
  fieldMarks: "Blue lines on yellow with a black spot high at the tail base",
  shape: "snapper",
  proportions: [0.987, 0.965],
  body: "#d9a031",
  accent: "#2696c9",
  mark: "lines",
  detail:
    "color=mix(color,vec3(0.090,0.082,0.110),spot(.04,length(p.xy-vec2(-.216,.05))));color=mix(color,ink,spot(.043,length(p.xy-vec2(-.26,.049))));color=mix(color,vec3(.91,.33,.07),spot(.027,abs(x-.205+.25*y)));",
  length: 0.29,
  count: 2,
  sites: [3, 25, 26],
  reefRange: [5, 22],
  homeRadius: 3.172,
  cruiseSpeed: 0.354,
  stroke: [0.084, 0.519],
});

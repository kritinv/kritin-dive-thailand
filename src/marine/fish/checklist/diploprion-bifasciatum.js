import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/checklist.md.
export default regionalFish({
  name: "Barred soapfish",
  scientificName: "Diploprion bifasciatum",
  fieldMarks: "Coal band on lemon with coal shoulder band",
  shape: "hind",
  proportions: [1.014, 0.955],
  body: "#efc525",
  accent: "#262527",
  mark: "bar",
  detail:
    "color=mix(color,vec3(0.149,0.145,0.153),spot(.033,abs(x-.227+.4*y)));",
  length: 0.17,
  count: 1,
  sites: [3, 20, 24],
  reefRange: [4, 20],
  homeRadius: 2.784,
  cruiseSpeed: 0.286,
  stroke: [0.085, 0.534],
});

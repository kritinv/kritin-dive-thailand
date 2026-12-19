import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/checklist.md.
export default regionalFish({
  name: "Vagabond butterflyfish",
  scientificName: "Chaetodon vagabundus",
  fieldMarks: "Charcoal fine lines on white with yellow tail",
  shape: "butterfly",
  proportions: [1.063, 0.993],
  body: "#f8f4e7",
  accent: "#30343a",
  mark: "lines",
  detail:
    "color=mix(color,vec3(0.969,0.827,0.243),1.-smoothstep(-.32,-.27,x));color=mix(color,ink,spot(.043,abs(x-.31+.18*y)));color*=1.-.81*spot(.043,abs(x+.235-.33*y));",
  length: 0.16,
  count: 2,
  sites: [21, 22, 24],
  reefRange: [3, 22],
  homeRadius: 2.367,
  cruiseSpeed: 0.32,
  stroke: [0.084, 0.5],
});

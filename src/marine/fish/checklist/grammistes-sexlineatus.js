import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/checklist.md.
export default regionalFish({
  name: "Sixline soapfish",
  scientificName: "Grammistes sexlineatus",
  fieldMarks: "Cream stripes on coal",
  shape: "hind",
  proportions: [1.031, 0.917],
  body: "#262527",
  accent: "#f2deb9",
  mark: "stripes6",
  length: 0.16,
  count: 1,
  sites: [1, 24, 26],
  reefRange: [7, 27],
  homeRadius: 2.423,
  cruiseSpeed: 0.321,
  stroke: [0.079, 0.505],
});

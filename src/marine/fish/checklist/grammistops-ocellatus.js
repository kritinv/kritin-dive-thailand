import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/checklist.md.
export default regionalFish({
  name: "Ocellate soapfish",
  scientificName: "Grammistops ocellatus",
  fieldMarks: "Coal flank patch on stone",
  shape: "hind",
  proportions: [0.985, 0.993],
  body: "#8e8981",
  accent: "#262527",
  mark: "spot",
  length: 0.09,
  count: 1,
  sites: [0, 1, 22],
  reefRange: [7, 28],
  homeRadius: 2.059,
  cruiseSpeed: 0.253,
  stroke: [0.085, 0.494],
});

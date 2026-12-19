import { regionalFish } from "../regional/anatomy.js";

// Satapoomin (2011), PDF p. 29. See docs/checklist.md.
export default regionalFish({
  name: "Flagtail tilefish",
  scientificName: "Malacanthus brevirostris",
  fieldMarks: "Ink tail markings on gray",
  shape: "forked",
  proportions: [0.985, 1.009],
  body: "#82868b",
  accent: "#182330",
  mark: "fork",
  detail:
    "if(x<-.314)color=mix(ivory,ink,spot(.022,abs(abs(y)+.61*(x+.316))));",
  length: 0.26,
  count: 2,
  sites: [8, 21, 25],
  reefRange: [4, 23],
  homeRadius: 2.483,
  cruiseSpeed: 0.381,
  stroke: [0.086, 0.56],
});

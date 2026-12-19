import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Wards sleeper",
  scientificName: "Valenciennea wardii",
  shape: "goby",
  proportions: [1.061, 1.059],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "bars5",
  detail: `
    if(x>.211)color=mix(color,azure,spot(.008,abs(y-.032+.034*sin(15.*x))));
  `,
  length: 0.11,
  count: 1,
  sites: [2, 8, 29],
  reefRange: [3, 21],
  homeRadius: 0.75,
  cruiseSpeed: 0.109,
  stroke: [0.085, 0.511],
});

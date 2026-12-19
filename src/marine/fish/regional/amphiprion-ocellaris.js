import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Ocellaris clownfish",
  scientificName: "Amphiprion ocellaris",
  shape: "clown",
  proportions: [1.056, 1.03],
  body: "#e17831",
  accent: "#f5ead8",
  mark: "plain",
  detail: `
    float band=min(abs(x-.202+.24*y),abs(x+.061-.052*exp(-130.*y*y)));
    float ring=min(band,.99*abs(x+.289));
    color=mix(color,ink,spot(.045,ring));
    color=mix(color,ivory,spot(.035,ring));
  `,
  length: 0.08,
  count: 3,
  sites: [2, 8, 21, 22, 24, 27],
  reefRange: [3, 22],
  homeRadius: 0.69,
  cruiseSpeed: 0.097,
  stroke: [0.1, 0.664],
});

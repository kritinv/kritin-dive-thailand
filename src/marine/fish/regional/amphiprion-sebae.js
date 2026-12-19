import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Sebae anemonefish",
  scientificName: "Amphiprion sebae",
  shape: "clown",
  proportions: [1.099, 0.99],
  body: "#222630",
  accent: "#f5ead8",
  mark: "plain",
  detail: `
    float swept=x+.087+.55*max(y,.0);
    color=mix(color,accentTone,spot(.048,min(abs(x-.191+.21*y),abs(swept))));
    if(x<-.326||y<-.208)color=lemon;
  `,
  length: 0.1,
  count: 3,
  sites: [2, 8, 21, 22, 24, 27],
  reefRange: [3, 23],
  homeRadius: 0.8,
  cruiseSpeed: 0.105,
  stroke: [0.06, 0.459],
});

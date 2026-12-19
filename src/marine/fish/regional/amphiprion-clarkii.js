import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Clark’s anemonefish",
  scientificName: "Amphiprion clarkii",
  shape: "clown",
  proportions: [1.074, 0.962],
  body: "#222630",
  accent: "#f5ead8",
  mark: "plain",
  detail: `
    float stripeDist=min(abs(x-.19+.22*y),abs(x+.077-.08*y));
    color=mix(color,vec3(.98,.58,.13),smoothstep(.28,.37,x));
    if(x<-.346)color=lemon;
    color=mix(color,accentTone,max(spot(.043,stripeDist),spot(.021,abs(x+.306))));
  `,
  length: 0.1,
  count: 3,
  sites: [2, 8, 21, 22, 24, 27],
  reefRange: [3, 25],
  homeRadius: 0.71,
  cruiseSpeed: 0.118,
  stroke: [0.104, 0.455],
});

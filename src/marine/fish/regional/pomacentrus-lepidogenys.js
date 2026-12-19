import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Scaly damsel",
  scientificName: "Pomacentrus lepidogenys",
  shape: "damsel",
  proportions: [1.062, 0.909],
  body: "#aec5d2",
  accent: "#507287",
  mark: "back",
  detail: `
    color=mix(color,lemon,.83*smoothstep(.114,.216,-x+.53*y)*smoothstep(-.064,.072,y));
  `,
  length: 0.08,
  count: 2,
  sites: [5, 24, 25],
  reefRange: [3, 27],
  homeRadius: 2.93,
  cruiseSpeed: 0.184,
  stroke: [0.092, 0.424],
});

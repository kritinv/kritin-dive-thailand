import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Potato grouper",
  scientificName: "Epinephelus tukula",
  shape: "hind",
  proportions: [1.016, 0.995],
  body: "#c8d6d6",
  accent: "#835439",
  mark: "plain",
  detail: `
    float patches=mottling(p.xy*vec2(8.,9.)+hueShift)+.16*mottling(p.xy*40.);
    color=mix(baseTone,vec3(.19,.161,.134),smoothstep(.047,.102,patches));
  `,
  length: 0.86,
  count: 1,
  sites: [2, 3, 24],
  reefRange: [10, 28],
  homeRadius: 4.28,
  cruiseSpeed: 0.802,
  stroke: [0.093, 0.479],
});

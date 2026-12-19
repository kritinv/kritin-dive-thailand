import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 43. See docs/regional-fishes.md.
export default regionalFish({
  name: "Spotted sharpnose",
  scientificName: "Canthigaster solandri",
  shape: "puffer",
  proportions: [1.088, 1.068],
  body: "#835439",
  accent: "#28afbb",
  mark: "dots",
  detail: `
    float ocellus=length(p.xy-vec2(-.112,.124));
    color=mix(color,vec3(.98,.61,.184),smoothstep(.083,.161,-y));
    color=mix(color,azure,spot(.055,ocellus)*smoothstep(.116,.14,y));
    color=mix(color,ink,spot(.045,ocellus));
    if(x<-.331)color=mix(vec3(.921,.44,.132),azure,spot(.129,abs(fract(x*42.)-.5)));
  `,
  length: 0.09,
  count: 1,
  sites: [2, 23, 27],
  reefRange: [3, 27],
  homeRadius: 2.87,
  cruiseSpeed: 0.137,
  stroke: [0.088, 0.735],
});

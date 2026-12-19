import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 34. See docs/regional-fishes.md.
export default regionalFish({
  name: "Threespot damsel",
  scientificName: "Pomacentrus tripunctatus",
  shape: "damsel",
  proportions: [1.001, 1.056],
  body: "#835439",
  accent: "#28afbb",
  mark: "plain",
  detail: `
    float rear=length(p.xy-vec2(-.258,.036));
    float dorsal=length(p.xy-vec2(-.16,.162));
    color=mix(color,ivory,max(spot(.039,rear),spot(.04,dorsal)));
    color=mix(color,ink,max(spot(.033,rear),spot(.033,dorsal)));
    color=mix(color,azure,.74*spot(.008,abs(y-.101+.027*sin(16.*x)))*smoothstep(.05,.3,x));
  `,
  length: 0.09,
  count: 2,
  sites: [20, 24, 26],
  reefRange: [3, 27],
  homeRadius: 2.39,
  cruiseSpeed: 0.136,
  stroke: [0.09, 0.508],
});

import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 42. See docs/regional-fishes.md.
export default regionalFish({
  name: "Blackbelly triggerfish",
  scientificName: "Rhinecanthus verrucosus",
  shape: "trigger",
  proportions: [0.965, 1.036],
  body: "#918269",
  accent: "#222630",
  mark: "plain",
  detail: `
    color=mix(ivory,color,smoothstep(-.065,.032,y));
    color=mix(color,ink,spot(.102,length((p.xy-vec2(-.08,-.096))*vec2(.82,1.03))));
    float cheek=x-.18-.29*y;
    color=mix(color,azure,spot(.005,abs(abs(cheek)-.023))*smoothstep(-.024,.05,y));
    if(x>.19)color=mix(color,azure,spot(.009,abs(y+.032+.078*x)));
  `,
  length: 0.17,
  count: 1,
  sites: [22, 24, 27],
  reefRange: [3, 27],
  homeRadius: 3.15,
  cruiseSpeed: 0.22,
  stroke: [0.073, 0.46],
});

import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 40. See docs/regional-fishes.md.
export default regionalFish({
  name: "Bluespine unicornfish",
  scientificName: "Naso unicornis",
  shape: "unicorn",
  proportions: [0.947, 0.907],
  body: "#769188",
  accent: "#28afbb",
  mark: "plain",
  detail: `
    if(skinSection>.5&&skinSection<1.5&&x>-.334){
     color=mix(vec3(.79,.706,.38),azure,smoothstep(.219,.25,abs(y)));
    }
    float plate=length(vec2(abs(x+.263)-.027,y*1.38));
    color=mix(color,azure,spot(.025,plate));
    color=mix(color,ink,spot(.007,plate));
  `,
  length: 0.42,
  count: 2,
  sites: [0, 22, 23, 38, 39],
  reefRange: [3, 27],
  homeRadius: 3.08,
  cruiseSpeed: 0.338,
  stroke: [0.103, 0.517],
});

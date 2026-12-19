import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 33. See docs/regional-fishes.md.
export default regionalFish({
  name: "Longnose butterflyfish",
  scientificName: "Forcipiger longirostris",
  shape: "longnose",
  proportions: [1.075, 0.942],
  body: "#f1c528",
  accent: "#222630",
  mark: "plain",
  detail: `
    if(x>.139-.24*y)color=y>.052+.24*(x-.217)?ink:ivory;
    if(x>.121&&x<.224&&y<-.032)color=mix(color,ink,freckles(p.xy*39.,.18));
    if(x<-.34)color=vec3(.79,.827,.67);
    color=mix(color,ink,spot(.029,length(p.xy-vec2(-.166,-.224))));
  `,
  length: 0.16,
  count: 3,
  sites: [0, 8, 20],
  reefRange: [3, 27],
  homeRadius: 3.16,
  cruiseSpeed: 0.241,
  stroke: [0.064, 0.678],
});

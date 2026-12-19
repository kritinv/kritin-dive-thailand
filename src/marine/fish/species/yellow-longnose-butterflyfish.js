import { discFish } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const yellowLongnoseButterflyfish = reefResident({
  name: "Yellow longnose butterflyfish",
  scientificName: "Forcipiger flavissimus",
  gait: ["reef", 0.058, 0.66, 0.141],
  build: discFish("copper", 0.242),
  length: 0.18,
  count: 2,
  sites: [0, 1, 2, 3, 4, 5, 8, 20, 21, 23, 24, 25, 26, 27],
  scarce: false,
  paint: `
  color=lemon;
  if(x>.149-.24*y)color=y>.033+.26*(x-.243)?ink:ivory;
  if(x<-.338)color=vec3(.729,.805,.744);
  color=mix(color,ink,spot(.033,length(p.xy-vec2(-.162,-.222))));
  color=eye(color,(p.xy-vec2(.256,.062))/.031);
`,
});

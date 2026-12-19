import { reefResident, smallWrasse } from "../fish-families.js";

export const bluestreakCleanerWrasse = reefResident({
  name: "Bluestreak cleaner wrasse",
  scientificName: "Labroides dimidiatus",
  gait: ["wrasse", 0.067, 0.39, 0.126],
  build: smallWrasse,
  length: 0.1,
  count: 2,
  sites: [
    0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
    23, 24, 25, 26, 27, 28, 29,
  ],
  scarce: false,
  paint: `
  color=mix(vec3(.213,.692,.96),ivory,smoothstep(-.315,.312,x));
  float band=abs(y-.018-.021*sin(x*7.)+.41*max(0.,x-.326));
  color=mix(color,ink,spot(.019+.056*(1.-smoothstep(-.49,.202,x)),band));
  if(skinSection>.5)color=mix(azure,ivory,.57);
  color=eye(color,(p.xy-vec2(.314,.028))/.022);
`,
});

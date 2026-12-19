import { boxfishBody } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const yellowBoxfish = reefResident({
  name: "Yellow boxfish",
  scientificName: "Ostracion cubicus",
  gait: ["boxfish", 0.014, 0.69, 0.243],
  build: boxfishBody,
  length: 0.07,
  count: 1,
  sites: [
    0, 2, 6, 8, 11, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 28, 29, 30,
    31, 40, 41, 42,
  ],
  scarce: true,
  paint: `
  vec2 grid=vec2(x,y+.41*z)*vec2(9.,10.);
  color=mix(vec3(.994,.844,.091),ink,freckles(grid,.244));
  if(skinSection>.5 || x<-.31)color=vec3(.797,.787,.462);
  if(x>.426)color=vec3(.943,.725,.289);
  color=eye(color,(p.xy-vec2(.319,.093))/.052);
`,
});

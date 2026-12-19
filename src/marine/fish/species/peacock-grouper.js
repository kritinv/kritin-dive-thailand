import { reefResident, hindShape, hindFace } from "../fish-families.js";

export const peacockGrouper = reefResident({
  name: "Peacock grouper",
  scientificName: "Cephalopholis argus",
  gait: ["grouper", 0.081, 0.78, 0.162],
  build: hindShape,
  length: 0.38,
  count: 1,
  sites: [0, 1, 3, 4, 20, 21, 23, 24, 25, 26, 27, 29],
  scarce: false,
  paint:
    `
  color=mix(vec3(.498,.339,.236),vec3(.251,.197,.168),smoothstep(-.139,.105,y));
  if(x<.06)color+=.137*spot(.245,abs(fract((x-.134*y)*15.)-.5));
  color+=vec3(.283,.251,.183)*spot(.076,length(p.xy-vec2(.124,-.109)));
  vec2 cell=(p.xy+.004*sin(p.yx*41.))*vec2(27.,32.);
  color=mix(color,ink,freckles(cell,.293));
  color=mix(color,vec3(.195,.635,.953),freckles(cell,.189));
` + hindFace,
});

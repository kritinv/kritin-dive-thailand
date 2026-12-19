import { triggerBody } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const blueTriggerfish = reefResident({
  name: "Blue triggerfish",
  scientificName: "Pseudobalistes fuscus",
  gait: ["trigger", 0.023, 0.39, 0.174],
  build: triggerBody,
  length: 0.16,
  count: 1,
  sites: [0, 2, 24, 25],
  scarce: true,
  paint: `
  vec2 cells=vec2(17.*x+sin(27.*y),24.*y+sin(24.*x));
  float net=abs(mottling(cells)+.074*cos(78.*y+sin(57.*x)));
  color=mix(vec3(.938,.567,.176),vec3(.096,.319,.793),spot(.083,net));
  if(skinSection>.5 || x<-.33)color=mix(azure,lemon,freckles(p.xy*29.,.299));
  color=eye(color,(p.xy-vec2(.202,.111))/.031);
`,
});

import { reefResident, butterflyBody } from "../fish-families.js";

export const eightband = reefResident({
  name: "Eight-banded butterflyfish",
  scientificName: "Chaetodon octofasciatus",
  fieldMarks:
    "Thin dark bars on a pale body and a black spot at the tail base",
  gait: ["reef", 0.063, 0.63, 0.141],
  build: butterflyBody,
  length: 0.111,
  count: 2,
  graze: true,
  paint: `
  color=mix(vec3(.984,.878,.331),ivory,smoothstep(-.11,.28,x));
  float band=abs(fract((x-.302+.064*y)*10.86+.5)-.5);
  if(x<.381 && x>-.374)color=mix(color,ink,spot(.148,band));
  if(x<-.374)color=mix(lemon,ivory,step(-.45,x));
  color=eye(color,(p.xy-vec2(.302,.068))/.033);
`,
});

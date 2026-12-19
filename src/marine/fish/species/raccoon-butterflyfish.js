import { reefResident, butterflyBody } from "../fish-families.js";

export const raccoonButterflyfish = reefResident({
  name: "Raccoon butterflyfish",
  scientificName: "Chaetodon lunula",
  gait: ["reef", 0.068, 0.63, 0.141],
  build: butterflyBody,
  length: 0.167,
  count: 2,
  sites: [0, 1, 2, 3, 4, 5, 8, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 38, 39],
  reefRange: [3, 24],
  homeRadius: 1.71,
  cruiseSpeed: 0.203,
  graze: true,
  paint: `
  color=mix(vec3(.998,.767,.134),vec3(.523,.328,.155),smoothstep(-.011,.252,y));
  if(y<.012)color*=1.-.36*spot(.081,abs(fract((x-.73*y)*14.)-.5));
  if(x>.101&&y>-.051)color=mix(color,ivory,spot(.062,abs(x-.213+.141*y)));
  if(y>.06&&x<.216)color=mix(color,ink,spot(.052,abs(x-.272+1.37*y)));
  color=mix(color,ink,spot(.063,abs(x-.323+.29*y)));
  color=mix(color,ink,spot(.05,length(p.xy-vec2(-.284,.012))));
  color=eye(color,(p.xy-vec2(.308,.069))/.036);
`,
});

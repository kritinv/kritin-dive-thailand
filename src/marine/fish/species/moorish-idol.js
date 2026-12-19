import { discFish } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const moorishIdol = reefResident({
  name: "Moorish idol",
  scientificName: "Zanclus cornutus",
  gait: ["reef", 0.071, 0.46, 0.141],
  build: discFish("banner", 0.277),
  length: 0.19,
  count: 2,
  sites: [1, 2, 4, 5, 8, 20, 21, 23, 24, 25, 26, 27, 28, 29],
  scarce: false,
  paint: `
  float q=x+.71*y*y;
  color=mix(ivory,lemon,smoothstep(-.184,.024,x));
  if(abs(q-.201)<.095 || abs(q+.163)<.057)color=ink;
  if(x>.299)color=ivory;
  if(x>.348 && y<.05)color=ink;
  if(length(p.xy-vec2(.362,.008))<.039)color=vec3(.93,.598,.069);
  if(x<-.341)color=x<-.479?ivory:ink;
  if(y>.308)color=ivory;
  color=eye(color,(p.xy-vec2(.28,.066))/.029);
`,
});

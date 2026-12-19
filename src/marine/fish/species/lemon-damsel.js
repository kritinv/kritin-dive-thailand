import { reefResident, damselBody } from "../fish-families.js";

export const lemonDamsel = reefResident({
  name: "Lemon damsel",
  scientificName: "Pomacentrus moluccensis",
  gait: ["damsel", 0.08, 0.56, 0.159],
  build: damselBody(false, 0.191, 0.14, 0.032),
  length: 0.065,
  count: 9,
  sites: [
    1, 2, 3, 6, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24, 25, 27, 28, 29,
    32, 33, 34, 35, 38, 39,
  ],
  reefRange: [2, 18],
  homeRadius: 0.77,
  cruiseSpeed: 0.137,
  hovering: true,
  paint: `
  color=mix(vec3(1.,.931,.402),vec3(1.,.645,.03),smoothstep(-.14,.181,y));
  if(x<-.325 || skinSection>.5)color=mix(lemon,ivory,.31);
  color*=1.-.22*spot(.005,abs(x-.199-.91*y*y));
  color=eye(color,(p.xy-vec2(.346,.061))/.042);
`,
});

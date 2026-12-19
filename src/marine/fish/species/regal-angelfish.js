import { reefResident, angelBody } from "../fish-families.js";

export const regalAngelfish = reefResident({
  name: "Regal angelfish",
  scientificName: "Pygoplites diacanthus",
  gait: ["reef", 0.062, 0.58, 0.177],
  build: angelBody,
  length: 0.209,
  count: 1,
  sites: [0, 1, 2, 3, 4, 5, 8, 20, 21, 22, 23, 24, 25, 26, 27],
  reefRange: [6, 29],
  homeRadius: 1.96,
  cruiseSpeed: 0.228,
  graze: true,
  paint: `
  color=vec3(1.,.586,.068);
  float stripe=abs(fract((x-.186+.57*y*y)*11.4+.5)-.5);
  if(x<.233 && x>-.327){
    color=mix(color,vec3(.035,.101,.34),spot(.281,stripe));
    color=mix(color,vec3(.817,.943,1.),spot(.188,stripe));
  }
  if(x<-.354)color=lemon;
  if(y>.188 && x<-.089)color=mix(azure,ink,.69);
  color=mix(color,ink,spot(.052,length(p.xy-vec2(.314,.074))));
  color=eye(color,(p.xy-vec2(.314,.074))/.028);
`,
});

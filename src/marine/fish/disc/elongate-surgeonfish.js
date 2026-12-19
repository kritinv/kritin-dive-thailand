import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Blue horizontal lines with a double yellow stripe in front of the eye.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/acanthuridae/04.html
export const elongateSurgeonfish = reefResident({
  name: "Elongate surgeonfish",
  scientificName: "Acanthurus mata",
  gait: ["reef", 0.083, 0.483, 0.156],
  build: discFish("tang", 0.179),
  length: 0.311,
  count: 6,
  sites: [0, 4, 5, 26, 38, 39],
  reefRange: [8, 28],
  homeRadius: 3.67,
  cruiseSpeed: 0.36,
  graze: false,
  paint: `
  color=mix(vec3(.371,.359,.306),vec3(.243,.654,.85),spot(.113,abs(fract(y*29.)-.5)));
  if(x>.139)color=mix(color,lemon,spot(.014,abs(abs(y-.049)-.022*step(.309,x))));
  color=mix(color,ink,spot(.019,length(p.xy-vec2(.179,.072))));
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});

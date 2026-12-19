import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Irregular brown bars, dark ear spot and blue anal-fin edge.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacanthidae/04.html
export const multispineAngelfish = reefResident({
  name: "Multispine angelfish",
  scientificName: "Centropyge multispinis",
  gait: ["reef", 0.061, 0.538, 0.177],
  build: discFish("angel", 0.226),
  length: 0.089,
  count: 2,
  sites: [0, 5, 23, 27],
  reefRange: [5, 27],
  homeRadius: 0.85,
  cruiseSpeed: 0.126,
  graze: true,
  paint: `
  color=mix(vec3(.45,.258,.102),ink,spot(.169,abs(fract(x*17.+.094*sin(y*38.))-.5)));
  color=mix(color,ink,spot(.062,length(p.xy-vec2(.188,.065))));
  if(skinSection>.5&&y<-.213)color=azure;
  color=eye(color,(p.xy-vec2(.318,.065))/.032);
`,
});

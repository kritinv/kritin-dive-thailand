import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Blue stripes become cheek dots with paired rear black spots.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/acanthuridae/09.html
export const twospotBristletooth = reefResident({
  name: "Twospot bristletooth",
  scientificName: "Ctenochaetus binotatus",
  gait: ["reef", 0.067, 0.533, 0.156],
  build: discFish("tang", 0.217),
  length: 0.15,
  count: 2,
  sites: [3, 8, 20, 24],
  reefRange: [4, 23],
  homeRadius: 1.52,
  cruiseSpeed: 0.196,
  graze: true,
  paint: `
  float marks=x>.173?freckles(p.xy*27.,.156):spot(.117,abs(fract(y*29.+.126*sin(17.*x))-.5));
  color=mix(vec3(.42,.194,.117),vec3(.401,.73,.892),marks);
  color=mix(color,ink,spot(.028,length(vec2(x+.213,abs(y)-.129))));
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});

import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Olive centre, blue speckling and a blue-edged gill cover.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacanthidae/07.html
export const koranAngelfish = reefResident({
  name: "Koran angelfish",
  scientificName: "Pomacanthus semicirculatus",
  gait: ["reef", 0.073, 0.554, 0.177],
  build: discFish("angel", 0.257),
  length: 0.291,
  count: 1,
  sites: [2, 8, 21, 27],
  reefRange: [6, 28],
  homeRadius: 2.79,
  cruiseSpeed: 0.256,
  graze: true,
  paint: `
  color=mix(vec3(.697,.661,.27),vec3(.276,.212,.15),smoothstep(.031,.246,abs(x-.036)));
  color=mix(color,azure,freckles(p.xy*23.,.174));
  if(abs(x-.207-.91*y*y)<.008||abs(y)>.252||x<-.478)color=azure;
  color=eye(color,(p.xy-vec2(.318,.065))/.032);
`,
});

import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Blue girdle across the cheek and belly, spotted orange dorsal panel.
// https://fishesofaustralia.net.au/home/species/654
export const bluegirdledAngelfish = reefResident({
  name: "Bluegirdled angelfish",
  scientificName: "Pomacanthus navarchus",
  gait: ["reef", 0.07, 0.558, 0.177],
  build: discFish("angel", 0.265),
  length: 0.217,
  count: 1,
  sites: [20, 28],
  reefRange: [8, 27],
  homeRadius: 2.62,
  cruiseSpeed: 0.22,
  graze: true,
  paint: `
  float panel=min(.158-x+.43*y,y+.094-.36*x);
  color=mix(vec3(.037,.051,.204),vec3(1.,.614,.081),smoothstep(.0,.027,panel));
  color=mix(color,azure,spot(.009,abs(panel)));
  if(panel>.014)color=mix(color,ink,freckles(p.xy*17.,.114));
  if(x<-.324)color=lemon;
  color=eye(color,(p.xy-vec2(.318,.065))/.032);
`,
});

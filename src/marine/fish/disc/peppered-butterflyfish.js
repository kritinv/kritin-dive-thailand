import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Brown pepper spots, tan back and a dark band on the pale tail.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/chaetodontidae/06.html
export const pepperedButterflyfish = reefResident({
  name: "Peppered butterflyfish",
  scientificName: "Chaetodon guttatissimus",
  gait: ["reef", 0.061, 0.546, 0.141],
  build: discFish("butterfly", 0.243),
  length: 0.097,
  count: 2,
  sites: [3, 20, 22, 24, 27],
  reefRange: [4, 23],
  homeRadius: 1.12,
  cruiseSpeed: 0.132,
  graze: true,
  paint: `
  color=mix(ivory,vec3(.76,.62,.44),smoothstep(-.12,.18,y));
  if(x<.209)color=mix(color,vec3(.22,.12,.078),freckles(p.xy*23.+hueShift,.201));
  if(x<-.34)color=mix(vec3(1.,.92,.55),ink,spot(.018,abs(x+.421)));
  color=mix(color,ink,spot(0.029,abs(x-.322+.22*y)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});

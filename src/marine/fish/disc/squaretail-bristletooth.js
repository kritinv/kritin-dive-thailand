import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Blue flecks on rusty brown and fine blue margins on the fins.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/acanthuridae/11.html
export const squaretailBristletooth = reefResident({
  name: "Squaretail bristletooth",
  scientificName: "Ctenochaetus truncatus",
  gait: ["reef", 0.066, 0.537, 0.141],
  build: discFish("butterfly", 0.225),
  length: 0.143,
  count: 2,
  sites: [0, 22, 23, 27],
  reefRange: [5, 24],
  homeRadius: 1.41,
  cruiseSpeed: 0.182,
  graze: true,
  paint: `
  color=mix(vec3(.557,.218,.137),vec3(.511,.832,.944),freckles(p.xy*27.,.156));
  if(x<-.307)color=vec3(.239,.128,.089);
  if(abs(y)>.206&&skinSection>.5)color=azure;
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});

import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// White forehead spot, black shoulder spot and black-edged white anal fin.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacanthidae/01.html
export const threespotAngelfish = reefResident({
  name: "Threespot angelfish",
  scientificName: "Apolemichthys trimaculatus",
  gait: ["reef", 0.068, 0.539, 0.177],
  build: discFish("angel", 0.229),
  length: 0.17,
  count: 1,
  sites: [1, 3, 4, 5, 23],
  reefRange: [7, 31],
  homeRadius: 2.14,
  cruiseSpeed: 0.198,
  graze: true,
  paint: `
  color=lemon;
  if(y<-.173&&skinSection>.5)color=y<-.219?ink:ivory;
  color=mix(color,ivory,spot(.024,length(p.xy-vec2(.318,.129))));
  color=mix(color,ink,spot(.045,length(p.xy-vec2(.178,.089))));
  if(x>.449)color=azure;
  color=eye(color,(p.xy-vec2(.318,.065))/.032);
`,
});

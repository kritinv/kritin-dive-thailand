import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Round shoulder spot behind a blue-lined face and yellow dorsal.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/acanthuridae/01.html
export const roundspotSurgeonfish = reefResident({
  name: "Roundspot surgeonfish",
  scientificName: "Acanthurus bariene",
  gait: ["reef", 0.078, 0.533, 0.156],
  build: discFish("tang", 0.218),
  length: 0.326,
  count: 2,
  sites: [0, 4, 24],
  reefRange: [7, 31],
  homeRadius: 2.91,
  cruiseSpeed: 0.31,
  graze: true,
  paint: `
  color=mix(vec3(.423,.284,.169),vec3(.475,.681,.771),spot(.089,abs(fract(y*31.+.07*sin(x*33.))-.5)));
  color=mix(color,ink,spot(.038,length(p.xy-vec2(.198,.079))));
  if(y>.187||x<-.361)color=lemon;
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});

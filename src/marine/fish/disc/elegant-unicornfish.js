import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Yellow dorsal, dark muzzle and yellow line from eye to lips.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/acanthuridae/12.html
export const elegantUnicornfish = reefResident({
  name: "Elegant unicornfish",
  scientificName: "Naso elegans",
  gait: ["reef", 0.081, 0.516, 0.156],
  build: discFish("tang", 0.184),
  length: 0.329,
  count: 2,
  sites: [1, 2, 24, 26],
  reefRange: [5, 25],
  homeRadius: 3.21,
  cruiseSpeed: 0.345,
  graze: true,
  paint: `
  color=vec3(.47,.424,.383);
  if(x>.271&&y>.17-.39*x)color=ink;
  if(x>.276)color=mix(color,lemon,spot(.015,abs(y-.17+.39*x)));
  if(y>.144&&skinSection>.5)color=lemon;
  if(x<-.385)color=ink;
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});

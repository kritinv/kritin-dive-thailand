import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Fine dark bars over grey with a diffuse yellow midline.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/acanthuridae/14.html
export const oneknifeUnicornfish = reefResident({
  name: "Oneknife unicornfish",
  scientificName: "Naso thynnoides",
  gait: ["reef", 0.08, 0.478, 0.156],
  build: discFish("tang", 0.169),
  length: 0.239,
  count: 5,
  sites: [0, 3, 26],
  reefRange: [8, 30],
  homeRadius: 3.39,
  cruiseSpeed: 0.327,
  graze: false,
  paint: `
  color=mix(vec3(.64,.688,.714),vec3(.175,.261,.326),spot(.115,abs(fract(x*49.)-.5)));
  color=mix(color,lemon,.49*(1.-smoothstep(.006,.063,abs(y))));
  if(x>.246)color=mix(vec3(.56,.607,.626),ink,freckles(p.xy*23.,.121));
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});

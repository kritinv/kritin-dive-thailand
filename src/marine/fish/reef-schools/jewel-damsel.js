import { schoolMember } from "./families.js";

// Sky-blue points on slate grey.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/33.html
export const plectroglyphidodonLacrymatus = schoolMember({
  name: "Jewel damsel",
  scientificName: "Plectroglyphidodon lacrymatus",
  kind: "damsel",
  height: 0.187,
  length: 0.09,
  count: 2,
  sites: [0, 3, 4, 8, 20, 22, 24, 26, 28],
  reefRange: [1, 14],
  homeRadius: 1.21,
  cruiseSpeed: 0.206,
  stroke: 0.086,
  coast: 0.52,
  paint: `
   color=mix(vec3(.787,.703,.384),vec3(.247,.26,.302),smoothstep(-.193,-.019,y));
   color=tail?vec3(.858,.817,.562):mix(color,vec3(.156,.727,1.),freckles(p.xy*vec2(27.,31.),.183));
`,
});

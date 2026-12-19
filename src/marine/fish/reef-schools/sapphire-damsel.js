import { schoolMember } from "./families.js";

// Blue-green scales and mark high on gill.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/42.html
export const pomacentrusPavo = schoolMember({
  name: "Sapphire damsel",
  scientificName: "Pomacentrus pavo",
  kind: "damsel",
  height: 0.18,
  length: 0.08,
  count: 6,
  sites: [0, 1, 8, 20, 21, 26, 28, 29],
  reefRange: [2, 16],
  homeRadius: 1.19,
  cruiseSpeed: 0.203,
  stroke: 0.086,
  coast: 0.52,
  paint: `
   color=mix(vec3(.142,.742,.747),vec3(.141,.429,.763),smoothstep(-.154,.171,y));
   color+=vec3(.117,.181,.246)*freckles(p.xy*vec2(23.,29.),.191);
   color*=1.-.62*spot(.023,length(p.xy-vec2(.24,.083)));
`,
});

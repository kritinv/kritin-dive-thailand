import { schoolMember } from "./families.js";

// Dark body giving way to a white tail.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/38.html
export const pomacentrusChrysurus = schoolMember({
  name: "Whitetail damsel",
  scientificName: "Pomacentrus chrysurus",
  kind: "damsel",
  height: 0.195,
  length: 0.08,
  count: 4,
  sites: [
    0, 6, 7, 8, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 26, 28, 29, 30, 32, 34,
    35, 36, 37, 38, 39, 41, 42,
  ],
  reefRange: [2, 18],
  homeRadius: 1.19,
  cruiseSpeed: 0.203,
  stroke: 0.086,
  coast: 0.52,
  paint: `
   color=tail?ivory:mix(vec3(.163,.138,.166),vec3(.45,.402,.34),smoothstep(-.23,.323,x));
   color=mix(color,ink,spot(.017,length(p.xy-vec2(.203,.027))));
`,
});

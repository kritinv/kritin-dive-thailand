import { schoolMember } from "./families.js";

// Greenish silver and tiny pectoral spot.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/06.html
export const amblyglyphidodonIndicus = schoolMember({
  name: "Indian damselfish",
  scientificName: "Amblyglyphidodon indicus",
  kind: "damsel",
  height: 0.217,
  length: 0.1,
  count: 6,
  sites: [0, 1, 8, 20, 22, 26, 28],
  reefRange: [3, 20],
  homeRadius: 1.22,
  cruiseSpeed: 0.209,
  stroke: 0.086,
  coast: 0.52,
  paint: `
   color=mix(vec3(.958,.915,.624),vec3(.355,.586,.461),smoothstep(-.197,.176,y));
   if(fin)color*=.825;
   color=mix(color,ink,spot(.013,length(p.xy-vec2(.201,.035))));
`,
});

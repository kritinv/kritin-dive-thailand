import { schoolMember } from "./families.js";

// Lemon belly and dark shoulder dot.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/07.html
export const amblyglyphidodonLeucogaster = schoolMember({
  name: "Whitebelly damselfish",
  scientificName: "Amblyglyphidodon leucogaster",
  kind: "damsel",
  height: 0.219,
  length: 0.12,
  count: 5,
  sites: [0, 2, 4, 5, 8, 21, 24, 27, 38, 39],
  reefRange: [3, 22],
  homeRadius: 1.25,
  cruiseSpeed: 0.215,
  stroke: 0.086,
  coast: 0.52,
  paint: `
   color=mix(lemon,vec3(.549,.671,.681),smoothstep(-.138,.01,y));
   color=mix(color,ink,spot(.026,length(p.xy-vec2(.207,.052))));
   if(y<-.12&&fin)color=lemon;
`,
});

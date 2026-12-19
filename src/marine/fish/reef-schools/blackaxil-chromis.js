import { schoolMember } from "./families.js";

// Turquoise body and black pectoral axil.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/13.html
export const chromisAtripectoralis = schoolMember({
  name: "Blackaxil chromis",
  scientificName: "Chromis atripectoralis",
  kind: "damsel",
  height: 0.174,
  length: 0.08,
  count: 14,
  sites: [
    0, 1, 3, 6, 7, 8, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 26, 29, 34,
    35, 36, 37, 38, 39, 41, 42,
  ],
  reefRange: [2, 21],
  homeRadius: 1.19,
  cruiseSpeed: 0.203,
  stroke: 0.086,
  coast: 0.52,
  paint: `
   color=mix(vec3(.578,.958,.829),vec3(.091,.561,.658),smoothstep(-.156,.148,y));
   color+=.077*freckles(p.xy*34.,.202);
   color=mix(color,ink,spot(.029,length(p.xy-vec2(.187,-.019))));
`,
});

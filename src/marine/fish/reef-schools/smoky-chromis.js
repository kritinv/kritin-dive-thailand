import { schoolMember } from "./families.js";

// Golden lower flank and ash-brown back.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/14.html
export const chromisCinerascens = schoolMember({
  name: "Smoky chromis",
  scientificName: "Chromis cinerascens",
  kind: "damsel",
  height: 0.171,
  length: 0.09,
  count: 11,
  sites: [
    0, 3, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 26, 28, 30, 31,
    32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44,
  ],
  reefRange: [2, 23],
  homeRadius: 1.21,
  cruiseSpeed: 0.206,
  stroke: 0.086,
  coast: 0.52,
  paint: `
   color=mix(vec3(.864,.711,.419),vec3(.319,.309,.279),smoothstep(-.164,.113,y));
   if(fin&&y<-.061)color=ivory;
`,
});

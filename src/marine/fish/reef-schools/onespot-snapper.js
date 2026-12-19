import { schoolMember } from "./families.js";

// Pink lower sides, spot below soft dorsal.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/lutjanidae/16.html
export const lutjanusMonostigma = schoolMember({
  name: "Onespot snapper",
  scientificName: "Lutjanus monostigma",
  kind: "snapper",
  height: 0.17,
  notch: 0.058,
  length: 0.36,
  count: 2,
  sites: [0, 2, 3, 6, 7, 11, 12, 18, 20, 22, 24, 25, 36, 38, 39],
  reefRange: [6, 31],
  homeRadius: 3.82,
  cruiseSpeed: 0.559,
  stroke: 0.098,
  coast: 0.49,
  paint: `
   color=fin?vec3(.935,.773,.281):mix(vec3(.984,.803,.724),vec3(.418,.409,.333),smoothstep(-.108,.149,y));
   color=mix(color,ink,spot(.031,length(p.xy-vec2(-.135,.071))));
`,
});

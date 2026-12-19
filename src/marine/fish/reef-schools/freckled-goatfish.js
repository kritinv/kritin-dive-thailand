import { schoolMember } from "./families.js";

// Rusty freckles, striped tail and dark midline.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/mullidae/top.html
export const upeneusTragula = schoolMember({
  name: "Freckled goatfish",
  scientificName: "Upeneus tragula",
  kind: "goat",
  height: 0.109,
  length: 0.17,
  count: 3,
  sites: [
    8, 10, 13, 14, 15, 16, 17, 19, 21, 26, 28, 29, 30, 31, 32, 33, 34, 35, 36,
    37, 40, 41, 42, 43, 44,
  ],
  reefRange: [2, 23],
  homeRadius: 2.51,
  cruiseSpeed: 0.298,
  stroke: 0.097,
  coast: 0.47,
  paint: `
   color=mix(vec3(.96,.834,.706),vec3(.637,.276,.165),freckles(p.xy*vec2(23.,29.),.213));
   color=mix(color,vec3(.228,.137,.085),tail?spot(.187,abs(fract(abs(y)*25.)-.5)):spot(.014,abs(lineY-.024)));
`,
});

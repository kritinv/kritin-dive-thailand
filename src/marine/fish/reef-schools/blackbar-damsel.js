import { schoolMember } from "./families.js";

// Black rear bar and pale tail.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/32.html
export const plectroglyphidodonDickii = schoolMember({
  name: "Blackbar damsel",
  scientificName: "Plectroglyphidodon dickii",
  kind: "damsel",
  height: 0.192,
  length: 0.08,
  count: 2,
  sites: [1, 3, 8, 20, 21, 24, 26, 28, 29],
  reefRange: [2, 15],
  homeRadius: 1.19,
  cruiseSpeed: 0.203,
  stroke: 0.086,
  coast: 0.52,
  paint: `
   color=mix(ivory,vec3(.737,.578,.394),smoothstep(-.185,-.16,x));
   color=mix(color,ink,spot(.044,abs(x+.164+.19*y)));
`,
});

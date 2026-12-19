import { schoolMember } from "./families.js";

// Long black dash and separate tail dot.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/mullidae/02.html
export const parupeneusBarberinus = schoolMember({
  name: "Dash-dot goatfish",
  scientificName: "Parupeneus barberinus",
  kind: "goat",
  height: 0.128,
  length: 0.29,
  count: 2,
  sites: [0, 1, 3, 8, 20, 21, 22, 23, 24, 26, 27, 28, 29],
  reefRange: [3, 24],
  homeRadius: 2.68,
  cruiseSpeed: 0.334,
  stroke: 0.097,
  coast: 0.47,
  paint: `
   color=mix(ivory,vec3(.746,.469,.301),smoothstep(-.122,.124,y));
   color=mix(color,ink,max(spot(.024,abs(lineY-.023))*smoothstep(-.163,-.124,x),spot(.037,length(p.xy-vec2(-.252,.004)))));
`,
});

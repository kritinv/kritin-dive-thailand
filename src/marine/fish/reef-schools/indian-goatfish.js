import { schoolMember } from "./families.js";

// Golden flank saddle and dusky tail spot.
// https://www.researchgate.net/publication/281309349_An_update_to_the_list_of_coral_reef_fishes_from_Koh_Tao_Gulf_of_Thailand
export const parupeneusIndicus = schoolMember({
  name: "Indian goatfish",
  scientificName: "Parupeneus indicus",
  kind: "goat",
  height: 0.134,
  length: 0.24,
  count: 3,
  sites: [
    6, 7, 12, 13, 14, 15, 16, 17, 18, 19, 30, 31, 32, 33, 34, 35, 36, 37, 38,
    39, 41, 42, 43,
  ],
  reefRange: [3, 22],
  homeRadius: 2.61,
  cruiseSpeed: 0.319,
  stroke: 0.097,
  coast: 0.47,
  paint: `
   color=mix(ivory,vec3(.792,.473,.352),smoothstep(-.129,.097,y));
   color=mix(color,lemon,spot(.052,length((p.xy-vec2(-.086,.058))*vec2(.536,1.))));
   color=mix(color,ink,spot(.036,length(p.xy-vec2(-.262,.011))));
`,
});

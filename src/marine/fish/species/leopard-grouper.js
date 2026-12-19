import { reefResident, hindShape, hindFace } from "../fish-families.js";
export const leopardGrouper = reefResident({
  name: "Leopard grouper",
  scientificName: "Mycteroperca rosacea",
  fieldMarks:
    "Fine rust-colored spots on a gray-brown body with irregular bars",
  gait: ["grouper", 0.078, 0.74, 0.162],
  build: hindShape,
  length: 0.622,
  count: 1,
  paint:
    `
   float saddle=mottling(8.*p.xy+hueShift*18.)+.16*sin(32.*x+4.*y);
   color=mix(vec3(.817,.715,.549),vec3(.268,.207,.134),smoothstep(-.14,.151,y+.28*saddle));
   color*=.91+.59*saddle;
   color=mix(color,vec3(.34,.119,.053),.76*freckles(p.xy*vec2(34.,36.)+.155*sin(71.*p.yx),.286));
   if(skinSection>.5)color*=.69;
 ` + hindFace,
});

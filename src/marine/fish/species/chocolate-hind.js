import { reefResident, hindShape, hindFace } from "../fish-families.js";

export const chocolateHind = reefResident({
  name: "Chocolate hind",
  build: hindShape,
  length: 0.21,
  count: 1,
  sites: [6, 7, 11, 12, 14, 16, 18, 19, 30, 31, 40],
  scarce: false,
  motion: 0.604,
  paint:
    `
  float band=abs(fract((x-.094*y+.006*sin(29.*x))*12.)-.5);
  color=mix(vec3(.474,.323,.249),vec3(.293,.167,.09),1.-smoothstep(.16,.306,band));
  if(x>.19 || skinSection>.5)color=vec3(.371,.272,.171);
  color+=.073*mottling(p.xy*39.);
  color=mix(color,ink,spot(.029,length(p.xy-vec2(.212,.049))));
` + hindFace,
});

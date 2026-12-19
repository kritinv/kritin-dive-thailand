import { reefResident, rabbitBody } from "../fish-families.js";

export const java = reefResident({
  name: "Java rabbitfish",
  scientificName: "Siganus javus",
  fieldMarks: "Small white spots on the back give way to wavy stripes below",
  gait: ["reef", 0.072, 0.54, 0.156],
  build: rabbitBody,
  length: 0.259,
  count: 17,
  graze: true,
  paint: `
  color=mix(vec3(.647,.698,.641),vec3(.267,.363,.346),smoothstep(-.143,.109,y));
  float stripe=spot(.202,abs(fract((y+.013*sin(12.*x))*43.)-.5));
  color=mix(color,ivory,mix(stripe,freckles(p.xy*49.,.296),smoothstep(-.08,.017,y))*.911);
  if(x<-.322 || skinSection>.5)color=vec3(.398,.373,.213);
  color=eye(color,(p.xy-vec2(.301,.049))/.032);
`,
});

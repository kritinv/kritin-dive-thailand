import { reefResident, damselBody } from "../fish-families.js";

export const allensDamsel = reefResident({
  name: "Allen’s damsel",
  scientificName: "Pomacentrus alleni",
  gait: ["damsel", 0.079, 0.55, 0.159],
  build: damselBody(false, 0.158, 0.152, 0.054),
  length: 0.066,
  count: 10,
  sites: [1, 2, 3, 8, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29],
  reefRange: [3, 19],
  homeRadius: 1.05,
  cruiseSpeed: 0.161,
  hovering: true,
  paint: `
  color=mix(vec3(.058,.297,.783),vec3(.031,.818,1.),smoothstep(-.142,.131,y));
  if(skinSection>.5 && y<-.064)color=lemon;
  if(x<-.32&&y<-.016)color=mix(color,ink,spot(.033,abs(y-.613*(x+.314))));
  color=eye(color,(p.xy-vec2(.348,.04))/.036);
`,
});

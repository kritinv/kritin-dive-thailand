import { reefResident, rabbitBody } from "../fish-families.js";

export const dusky = reefResident({
  name: "Dusky rabbitfish",
  scientificName: "Siganus fuscescens",
  fieldMarks:
    "Fine pale spots on a greenish gray back that fades to silver below",
  gait: ["reef", 0.073, 0.57, 0.156],
  build: rabbitBody,
  length: 0.162,
  count: 9,
  graze: true,
  paint: `
  color=mix(vec3(.641,.679,.666),vec3(.312,.371,.243),smoothstep(-.087,.121,y));
  color+=freckles(p.xy*43.,.18)*vec3(.189,.271,.223);
  color*=.92+.19*mottling(p.xy*14.);
  if(x<-.336 || skinSection>.5)color=vec3(.47,.488,.327);
  color=eye(color,(p.xy-vec2(.301,.049))/.032);
`,
});

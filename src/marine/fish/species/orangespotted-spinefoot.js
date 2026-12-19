import { reefResident, rabbitBody } from "../fish-families.js";

export const orangeSpinefoot = reefResident({
  name: "Orangespotted spinefoot",
  scientificName: "Siganus guttatus",
  gait: ["reef", 0.071, 0.57, 0.156],
  build: rabbitBody,
  length: 0.249,
  count: 3,
  sites: [8, 13, 15, 16, 17, 19, 20, 21, 22, 27, 28, 29, 38, 39],
  reefRange: [2, 15],
  homeRadius: 1.91,
  cruiseSpeed: 0.235,
  graze: true,
  paint: `
  color=mix(ivory,vec3(.345,.561,.644),smoothstep(-.121,.184,y));
  vec2 uv=vec2(x+.038*sin(y*12.),y+.13*x*x)*vec2(15.,16.)+hueShift;
  float rust=.261+.081*mottling(uv*.7);
  if(x>.218)uv=p.xy*24.+hueShift;
  color=mix(color,vec3(.825,.413,.118),freckles(uv,rust));
  float blotch=length((p.xy-vec2(-.169,.107))*vec2(.86,1.));
  color=mix(color,vec3(1.,.838,.053),1.-smoothstep(.043,.057,blotch));
  color*=1.-.25*spot(.003,abs(x-.196-.94*y*y));
  color=eye(color,(p.xy-vec2(.301,.049))/.033);
`,
});

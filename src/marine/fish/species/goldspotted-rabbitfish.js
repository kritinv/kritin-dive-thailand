import { reefResident, rabbitBody } from "../fish-families.js";

// Siganus punctatus. Keep the Gulf record separate from the related
// S. stellatus on the Indian Ocean side.
export const goldRabbit = reefResident({
  name: "Goldspotted rabbitfish",
  scientificName: "Siganus punctatus",
  gait: ["reef", 0.079, 0.49, 0.156],
  build: rabbitBody,
  length: 0.271,
  count: 2,
  sites: [6, 12, 13, 14, 15, 16, 17, 18, 19],
  reefRange: [4, 24],
  homeRadius: 1.84,
  cruiseSpeed: 0.253,
  graze: true,
  paint: `
  color=mix(vec3(.713,.874,.925),vec3(.119,.423,.591),smoothstep(-.173,.121,y));
  vec2 mesh=vec2(x,y+.16*x*x)*vec2(18.,20.)+hueShift;
  if(x<-.319||x>.215)mesh=p.xy*26.+hueShift;
  color=mix(color,vec3(.665,.278,.103),freckles(mesh,.317));
  color=mix(color,vec3(.994,.61,.176),freckles(mesh,.255));
  float ear=length((p.xy-vec2(.201,.052))*vec2(1.14,1.));
  color=mix(color,ink,.91*spot(.028,ear));
  color=eye(color,(p.xy-vec2(.301,.049))/.031);
`,
});

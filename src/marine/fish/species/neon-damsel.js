import { reefResident, damselBody } from "../fish-families.js";

export const neonDamsel = reefResident({
  name: "Neon damsel",
  scientificName: "Pomacentrus coelestis",
  gait: ["damsel", 0.088, 0.52, 0.159],
  build: damselBody(false, 0.168, 0.138, 0.047),
  length: 0.071,
  count: 11,
  sites: [6, 7, 11, 12, 13, 14, 15, 16, 17, 18, 19, 30, 31, 34, 35, 40, 43, 44],
  reefRange: [2, 21],
  homeRadius: 1.12,
  cruiseSpeed: 0.165,
  hovering: true,
  paint: `
  color=mix(vec3(.027,.253,.883),vec3(.032,.839,1.),smoothstep(-.139,.14,y));
  color+=vec3(.02,.12,.19)*spot(.012,abs(y-.026+.11*x*x));
  if(x<-.293 || (skinSection>.5 && y<-.101))color=mix(lemon,vec3(.997,.559,.046),.5);
  color=eye(color,(p.xy-vec2(.338,.052))/.04);
`,
});

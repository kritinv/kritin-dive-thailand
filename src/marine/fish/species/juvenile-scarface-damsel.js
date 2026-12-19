import { reefResident, damselBody } from "../fish-families.js";

// Neoglyphidodon nigroris
export const juvenileScarfaceDamsel = reefResident({
  name: "Juvenile scarface damsel",
  build: damselBody(false, 0.21, 0.148, 0.041),
  length: 0.064,
  count: 2,
  sites: [1, 2, 13, 15, 16, 17, 18, 19, 20, 21, 24, 25, 28, 29, 38, 39],
  reefRange: [2, 14],
  homeRadius: 0.78,
  cruiseSpeed: 0.141,
  motion: 0.56,
  hovering: true,
  paint: `
  color=lemon;
  float bands=abs(abs(y-.021-.018*x+.21*x*x)-.071);
  if(x>-.326)color=mix(color,ink,spot(.021,bands));
  color*=1.-.914*spot(.017,length(p.xy-vec2(.183,-.012)));
  color=eye(color,(p.xy-vec2(.34,.064))/.043);
`,
});

import { reefResident, rabbitBody } from "../fish-families.js";

// Rabbitfish graze in pairs or travelling shoals. Sweetlips shelter by
// ledges in the daytime and have disproportionately fleshy jaws.
export const doubleBar = reefResident({
  name: "Double-barred rabbitfish",
  scientificName: "Siganus virgatus",
  fieldMarks: "Two broad dark diagonal bands near the head and a yellow tail",
  gait: ["reef", 0.076, 0.52, 0.156],
  build: rabbitBody,
  length: 0.238,
  count: 2,
  graze: true,
  paint: `
  color=mix(ivory,lemon,smoothstep(-.043,.204,y));
  color=mix(color,azure,.53*freckles(p.xy*41.,.232));
  float bar=x-.51*y;
  color=mix(color,ink,spot(.036,abs(abs(bar-.161)-.109))*smoothstep(-.118,-.015,y));
  if(x<-.31)color=lemon;
  color=eye(color,(p.xy-vec2(.301,.049))/.032);
`,
});

import { reefResident, damselBody } from "../fish-families.js";

// Chrysiptera brownriggii, barred phase
export const surgeDamsel = reefResident({
  name: "Surge damsel",
  scientificName: "Chrysiptera brownriggii",
  gait: ["damsel", 0.079, 0.59, 0.159],
  build: damselBody(false, 0.184, 0.138, 0.027),
  length: 0.067,
  count: 4,
  sites: [1, 3, 13, 14, 15, 16, 17, 19, 20, 21, 22, 24, 25, 27, 28, 29],
  reefRange: [1, 8],
  homeRadius: 0.71,
  cruiseSpeed: 0.158,
  hovering: true,
  paint: `
  color=mix(vec3(.394,.273,.184),vec3(.117,.084,.069),smoothstep(-.114,.168,y));
  float marks=min(abs(x+.171-.19*y),abs(x-.072+.16*y+.56*y*y));
  color=mix(color,ivory,spot(.034,marks));
  float cheek=abs(x-.232-.046*sin(y*13.));
  color=mix(color,lemon,spot(.023,cheek)*(1.-smoothstep(.069,.129,abs(y))));
  if(x<-.324)color=mix(color,ivory,.46);
  color+=.061*freckles(p.xy*38.,.241);
  color=eye(color,(p.xy-vec2(.343,.048))/.039);
`,
});

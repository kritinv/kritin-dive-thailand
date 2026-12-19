import { reefResident, rabbitBody } from "../fish-families.js";

// Siganus corallinus, adult
export const coralRabbit = reefResident({
  name: "Coral rabbitfish",
  scientificName: "Siganus corallinus",
  gait: ["reef", 0.073, 0.52, 0.156],
  build: rabbitBody,
  length: 0.213,
  count: 2,
  sites: [
    0, 1, 2, 3, 4, 5, 6, 8, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24, 25,
    26, 27, 28, 29,
  ],
  reefRange: [3, 23],
  homeRadius: 1.53,
  cruiseSpeed: 0.208,
  graze: true,
  paint: `
  color=mix(vec3(1.,.912,.406),vec3(1.,.525,.044),smoothstep(-.175,.121,y));
  if(skinSection<.5&&x>-.291){
    vec2 dots=(p.xy-vec2(.19*y*y,.013*sin(11.*x)))*vec2(23.,26.)+hueShift;
    color=mix(color,vec3(.151,.263,.486),freckles(dots,.227));
    color=mix(color,vec3(.353,.849,1.),freckles(dots,.148));
    vec2 mask=p.xy-vec2(.304,.048);
    color=mix(color,ink,.75*(1.-smoothstep(.036,.091,length(vec2(mask.x-.45*mask.y,.72*mask.y)))));
  }else{
    color=mix(lemon,ivory,.19+.06*cos(127.*x+69.*y));
  }
  color=eye(color,(p.xy-vec2(.301,.049))/.032);
`,
});

import { triggerBody } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";
export const finescale = reefResident({
  name: "Finescale triggerfish",
  scientificName: "Balistes polylepis",
  fieldMarks:
    "A deep, narrow body with fine scales and mostly plain tan sides",
  gait: ["trigger", 0.034, 0.54, 0.174],
  build: triggerBody,
  length: 0.389,
  count: 1,
  graze: true,
  paint: `
    color=mix(vec3(.816,.767,.659),vec3(.31,.295,.217),smoothstep(-.163,.179,y));
    float plates=freckles(p.xy*vec2(39.,47.),.412);
    color*=.78+.3*plates;
    if(skinSection>.5||x<-.343)color=mix(vec3(.38,.327,.201),ink,smoothstep(.187,.247,abs(y)));
    float canal=abs(y+.415*x-.149+.094*sin(x*13.));
    if(x>.19)color*=1.-.35*spot(.005,canal);
    color=eye(color,(p.xy-vec2(.202,.111))/.026);
 `,
});

import { reefFish } from "../fish-geometry.js";
// Lutjanus argentiventris. Rosy face, blue suborbital stripe, gold tail.
export const yellowSnapper = {
  name: "Yellow snapper",
  scientificName: "Lutjanus argentiventris",
  fieldMarks:
    "A blue streak below the eye, a rosy head and a bright yellow tail",
  gait: ["school", 0.094, 0.41, 0.13365],
  build: reefFish(0.178, false, false, true),
  length: 0.393,
  period: 0.596,
  count: 8,
  pattern: `
    vec3 rose=mix(vec3(.947,.88,.762),vec3(.71,.293,.21),smoothstep(-.169,.112,y));
    vec3 gold=mix(vec3(1.,.812,.214),vec3(.813,.486,.043),smoothstep(-.065,.167,y));
    vec3 color=mix(gold,rose,smoothstep(-.231,.152,x-.32*y));
    if(skinSection>.5||x<-.313)color=vec3(.985,.639,.098);
    else {
      color+=.074*mottling(p.xy*vec2(9.,63.));
      color*=1.-.31*spot(.0037,abs(x-.201-2.25*y*y));
      float blue=spot(.008,abs(y+.027-.112*(x-.3)))*smoothstep(.186,.256,x);
      color=mix(color,vec3(.22,.716,.961),blue);
      color+=.099*spot(.003,abs(y-.044-.091*x+.26*x*x));
      color=eye(color,(p.xy-vec2(.327,.036))/.033);
    }
 `,
};

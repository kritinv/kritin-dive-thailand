import { reefFish } from "../fish-geometry.js";

export const barracuda = {
  name: "Chevron barracuda",
  gait: ["barracuda", 0.094, 0.91, 0.0621],
  pursuit: true,
  build: reefFish(0.066, true),
  length: 0.78,
  period: 1.04,
  pattern: `
    vec3 color=mix(vec3(.88,.97,1.),vec3(.129,.28,.34),smoothstep(-.029,.056,y));
    float band=fract((x-abs(y)*.72)*27.);
    if (x<.29 && x>-.28) color*=1.-.48*spot(.18,abs(band-.5))*smoothstep(-.036,.026,y);
    if (x<-.344) color*=.44;
    if(x>.36) color*=1.-.77*spot(.0027,abs(y+.02-.062*(x-.36)));
    color=eye(color,(p.xy-vec2(.355,.009))/.017);
  `,
};

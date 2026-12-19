import { runnerBody } from "../fish-geometry.js";

export const runner = {
  name: "Rainbow runner",
  scientificName: "Elagatis bipinnulata",
  gait: ["school", 0.105, 0.24, 0.08],
  hunting: true,
  build: runnerBody,
  length: 0.71,
  period: 0.617,
  pattern: `
    vec3 color=mix(vec3(.89,.923,.916),vec3(.04,.287,.318),smoothstep(-.062,.053,y));
    float line=y-.028*x-.004;
    float spread=.012+.008*smoothstep(-.31,.01,x);
    color=mix(color,vec3(.835,.806,.249),spot(spread,abs(line)));
    color=mix(color,vec3(.23,.727,.951),spot(.0063,abs(abs(line)-spread)));
    if(x<-.326) color=mix(vec3(.826,.763,.301),vec3(.3,.446,.259),smoothstep(.08,.144,abs(y)));
    if(x<-.185 && abs(y)>.041)color=vec3(.658,.71,.366);
    color=eye(color,(p.xy-vec2(.355,.017))/.021);
  `,
};

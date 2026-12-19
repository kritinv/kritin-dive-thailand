import { scadBody } from "../fish-geometry.js";

// Selaroides leptolepis. The gold line touches the top of the eye, and
// there is a dark patch on the edge of the gill cover.
export const scad = {
  name: "Yellowstripe scad",
  scientificName: "Selaroides leptolepis",
  fieldMarks:
    "A yellow stripe runs from above the eye to the tail base past a dark gill spot",
  gait: ["school", 0.113, 0.44, 0.089],
  cadence: 1.43,
  schooling: true,
  verticalSpread: 1.08,
  length: 0.154,
  period: 0.326,
  build: scadBody,
  pattern: `
    float line=y-.023-.059*x;
    vec3 color=mix(vec3(.911,.968,.996),vec3(.101,.379,.567),smoothstep(-.026,.092,y));
    color+=.096*spot(.026,abs(y+.023));
    vec3 gold=vec3(1.,.867,.169);
    color=mix(color,gold,spot(.0175,abs(line)));
    if(x<-.33)color=mix(color,gold,.75);
    color=mix(color,vec3(.027,.055,.068),spot(.018,length(p.xy-vec2(.226,.017))));
    color=eye(color,(p.xy-vec2(.34,.019))/.035);
  `,
};

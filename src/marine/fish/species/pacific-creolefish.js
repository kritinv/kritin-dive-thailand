import { reefFish } from "../fish-geometry.js";
// Cephalopholis colonus (formerly Paranthias colonus). Pale chain along the upper flanks.
export const creole = {
  name: "Pacific creolefish",
  scientificName: "Cephalopholis colonus",
  fieldMarks:
    "A row of pale spots high on the red flanks below the dorsal fin",
  gait: ["school", 0.112, 0.31, 0.13365],
  build: reefFish(0.155),
  length: 0.275,
  period: 0.495,
  count: 16,
  pattern: `
    vec3 color=mix(vec3(.96,.84,.64),vec3(.66,.194,.104),smoothstep(-.113,.071,y));
    float fleck=mottling(p.xy*vec2(23.,36.)+hueShift*7.);
    color+=vec3(.072,.108,.116)*fleck;
    color*=1.-.23*spot(.003,abs(x-.217-2.4*y*y));
    color+=.124*spot(.005,abs(y-.047-.076*x+.22*x*x));
    if(x<-.295||skinSection>.5)color=mix(color,vec3(.75,.195,.091),.68);
    float chain=min(length(p.xy-vec2(-.202,.04)),min(length(p.xy-vec2(-.076,.085)),length(p.xy-vec2(.077,.106))));
    color=mix(color,vec3(.98,.98,.9),spot(.014,chain));
    color*=1.-.79*spot(.014,length(p.xy-vec2(.197,.003)));
    color=eye(color,(p.xy-vec2(.331,.032))/.037);
  `,
};

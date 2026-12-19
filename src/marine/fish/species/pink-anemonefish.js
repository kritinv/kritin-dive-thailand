import { reefFish } from "../fish-geometry.js";

export const anemonefish = {
  name: "Pink anemonefish",
  scientificName: "Amphiprion perideraion",
  fieldMarks:
    "A thin white bar behind the eye and a pale stripe along the back",
  gait: ["damsel", 0.092, 0.44, 0.1336],
  build: reefFish(0.19, false, true),
  length: 0.093,
  period: 0.31,
  pattern: `
    vec3 color=mix(vec3(1.,.47,.23),vec3(1.,.63,.45),smoothstep(-.107,.093,y));
    if(skinSection>.5 || x<-.36)color=mix(color,vec3(1.,.91,.87),.74);
    if(abs(x-.197+.5*y*y)<.032 || (y>.05 && z<.023)) color=vec3(1.,.985,.95);
    color=eye(color,(p.xy-vec2(.347,.032))/.044);
  `,
};

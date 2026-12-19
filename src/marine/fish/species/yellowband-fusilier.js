import { reefFish } from "../fish-geometry.js";

// Pterocaesio chrysozona. The black is confined to the tail tips,
// unlike the shafts on the scissortail fusilier.
export const yellowband = {
  name: "Yellowband fusilier",
  scientificName: "Pterocaesio chrysozona",
  gait: ["school", 0.107, 0.41, 0.0988],
  schooling: true,
  build: reefFish(0.105),
  length: 0.203,
  period: 0.357,
  pattern: `
    vec3 color=mix(vec3(.97,.845,.81),vec3(.195,.562,.736),smoothstep(-.062,.073,y));
    float band=y-.008-x*.052+.025*x*x;
    color=mix(color,vec3(1.,.79,.065),spot(.021,abs(band))*smoothstep(-.355,-.31,x));
    color+=.109*spot(.004,abs(band-.026));
    if(x<-.34) color=mix(vec3(.693,.797,.842),vec3(.051,.073,.102),smoothstep(.094,.127,abs(y)));
    color=eye(color,(p.xy-vec2(.338,.018))/.035);
  `,
};

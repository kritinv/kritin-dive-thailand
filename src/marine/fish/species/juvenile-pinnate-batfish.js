import { ribbonBody } from "../fish-geometry.js";

export const youngPinnate = {
  name: "Juvenile pinnate batfish",
  scientificName: "Platax pinnatus",
  fieldMarks:
    "A bright orange rim outlines the dark body and long flowing fins",
  gait: ["batfish", 0.037, 0.67, 1.185],
  build: ribbonBody,
  length: 0.097,
  period: 0.877,
  batfish: true,
  juvenile: true,
  pattern: `
    vec3 color=vec3(.039,.034,.066)+.013*sin(y*49.+x*23.);
    float outline=0.;
    if(skinSection<.5){
      if(x<-.378)outline=max(1.-smoothstep(.003,.008,z),smoothstep(.464,.493,-x));
      if(x>.132 && y>-.045)outline=max(outline,1.-smoothstep(.017,.035,z));
    } else if(skinSection<1.5){
      outline=max(1.-smoothstep(.002,.005,z),smoothstep(1.,1.072,abs(y)));
      if(y<-.316 && x>0.)outline=smoothstep(.533,.7,-y);
    }
    color=mix(color,vec3(1.,.441,.038),outline);
    color=eye(color,(p.xy-vec2(.354,.018))/.029);
  `,
};

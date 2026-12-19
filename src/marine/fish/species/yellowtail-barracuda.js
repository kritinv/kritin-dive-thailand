import { barracudaBody, face } from "../barracudas/body.js";

export const yellowBarracuda = {
  name: "Yellowtail barracuda",
  fieldMarks: "Two faint stripes and a yellow tail with a greenish base",
  scientificName: "Sphyraena obtusata",
  gait: ["barracuda", 0.101, 0.84, 0.0583],
  pursuit: true,
  build: barracudaBody({
    height: 0.062,
    span: 0.0583,
    tail: 0.099,
    firstDorsal: 0.08,
  }),
  length: 0.448,
  period: 0.73,
  pattern: `
    vec3 color=mix(vec3(.94,.952,.937),vec3(.12,.34,.29),smoothstep(-.014,.046,y));
    if(skinSection<.5 && x<.32){
      float line=y-.018*x;
      color=mix(color,vec3(.634,.538,.217),.52*spot(.005,min(abs(line+.008),abs(line-.016))));
    }
    if(x<-.33)
      color=mix(vec3(.94,.81,.18),vec3(.29,.48,.22),smoothstep(-.42,-.33,x));
    ${face(0.021)}
  `,
};

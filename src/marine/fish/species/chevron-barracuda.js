import { barracudaBody, face } from "../barracudas/body.js";

export const barracuda = {
  name: "Chevron barracuda",
  fieldMarks: "Narrow flank bars and extra lobes on a dark tail",
  scientificName: "Sphyraena qenie",
  gait: ["barracuda", 0.094, 0.91, 0.0621],
  pursuit: true,
  build: barracudaBody({
    height: 0.066,
    span: 0.0621,
    tail: 0.114,
    scalloped: true,
  }),
  length: 0.78,
  period: 1.04,
  pattern: `
    vec3 color=mix(vec3(.88,.97,1.),vec3(.129,.28,.34),smoothstep(-.029,.056,y));
    float band=fract((x-.72*max(.0,y)+.18*min(.0,y))*38.);
    if (x<.233 && x>-.3 && skinSection<.5)
      color*=1.-.62*spot(.163,abs(band-.5))*smoothstep(-.036,.005,y);
    if (x<-.344) color=vec3(.04,.061,.073);
    ${face(0.017)}
  `,
};

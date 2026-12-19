import { reefResident, gruntBody } from "../fish-families.js";

export const oriental = reefResident({
  name: "Oriental sweetlips",
  scientificName: "Plectorhinchus vittatus",
  fieldMarks:
    "Black and white stripes along the sides and spots on the yellow fins",
  gait: ["school", 0.086, 0.64, 0.163],
  build: gruntBody,
  length: 0.326,
  count: 3,
  paint: `
  float q=y-.035*sin(9.*x)-.034*x;
  color=mix(ivory,ink,spot(.183+.297*y,abs(fract(q*15.)-.5)));
  color=mix(color,lemon,smoothstep(.307,.485,x));
  if(x<-.32 || skinSection>.5)color=mix(lemon,ink,freckles(p.xy*27.,.285));
  if(skinSection>1.5)color=lemon;
  color=eye(color,(p.xy-vec2(.321,.058))/.029);
`,
});

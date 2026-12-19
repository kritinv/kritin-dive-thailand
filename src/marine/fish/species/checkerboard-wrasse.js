import { reefResident, smallWrasse } from "../fish-families.js";

export const checkerboardWrasse = reefResident({
  name: "Checkerboard wrasse",
  scientificName: "Halichoeres hortulanus",
  gait: ["wrasse", 0.049, 0.55, 0.126],
  build: smallWrasse,
  length: 0.17,
  count: 2,
  sites: [0, 3, 8, 20, 21, 24, 25, 28, 29],
  scarce: false,
  paint: `
  color=mix(vec3(.11,.257,.272),vec3(.762,.907,.822),freckles(p.xy*vec2(27.,43.),.4));
  if(x>.19)color=mix(vec3(.087,.679,.559),vec3(.93,.482,.173),
    spot(.149,abs(fract((y+.018*cos(37.*x))*34.)-.5)));
  if(x<-.331 || skinSection>.5)color=vec3(.19,.654,.697);
  color=mix(color,lemon,spot(.029,length(p.xy-vec2(.124,.093))));
  color=eye(color,(p.xy-vec2(.314,.028))/.023);
`,
});

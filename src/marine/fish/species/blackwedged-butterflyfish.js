import { reefResident, butterflyBody } from "../fish-families.js";

export const blackwedgedButterflyfish = reefResident({
  name: "Blackwedged butterflyfish",
  scientificName: "Chaetodon falcula",
  gait: ["reef", 0.066, 0.56, 0.141],
  build: butterflyBody,
  length: 0.159,
  count: 2,
  sites: [1, 2, 3, 4, 5, 8, 20, 21, 22, 23, 24, 25, 26, 27, 28],
  reefRange: [3, 23],
  homeRadius: 1.54,
  cruiseSpeed: 0.186,
  graze: true,
  paint: `
  color=ivory*(1.-.32*spot(.055,abs(fract((x+.043*y)*19.)-.5)));
  if(y>.102 || x<-.235)color=lemon;
  float wedge=min(abs(x-.059+.14*y),abs(x+.147+.12*y));
  if(y>.006 && wedge<.011+.26*y)color=ink;
  if(abs(x-.321+.308*y)<.036 || abs(x+.29)<.029)color=ink;
  color=eye(color,(p.xy-vec2(.301,.068))/.034);
`,
});

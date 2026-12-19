import { profile } from "./profile.js";

// Orange back, yellow side bar and black eye stripe. See docs/labrids.md.
export const slingjawWrasse = profile({
  name: "Slingjaw wrasse",
  scientificName: "Epibulus insidiator",
  form: "rounded",
  height: 1.73,
  width: 1.43,
  stroke: [0.056, 0.581],
  length: 0.32,
  count: 1,
  sites: [6, 12, 14, 16, 18],
  reefRange: [5, 27],
  homeRadius: 2.75,
  cruiseSpeed: 0.291,
  graze: true,
  paint: `
  color=mix(vec3(.522,.471,.392),vec3(.914,.408,.176),smoothstep(.041,.154,y));
  color*=.7+.3*freckles(p.xy*19.,.443);
  color=mix(color,lemon,.68*spot(.057,abs(x-.05+.25*y)));
  if(x>.194)color=mix(vec3(.765,.761,.714),ink,spot(.013,abs(y-.062+.19*(x-.31))));
`,
});

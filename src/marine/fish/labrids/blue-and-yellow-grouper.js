import { profile } from "./profile.js";

// Blue-violet adult with yellow fins and an ochre upper lip. See docs/labrids.md.
export const blueAndYellowGrouper = profile({
  name: "Blue-and-yellow grouper",
  scientificName: "Epinephelus flavocaeruleus",
  form: "hind",
  height: 1.09,
  width: 1.13,
  stroke: [0.077, 0.818],
  length: 0.43,
  count: 1,
  sites: [0, 1, 2, 3, 4, 25, 26],
  reefRange: [8, 31],
  homeRadius: 1.96,
  cruiseSpeed: 0.201,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(.337,.482,.745),vec3(.133,.145,.282),smoothstep(-.115,.105,y));
  color*=.88+.12*freckles(p.xy*32.,.439);
  if(x<-.334||skinSection>.5||(x>.434&&y>-.022))color=lemon;
`,
});

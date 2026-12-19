import { profile } from "./profile.js";

// Terminal colour phase with pale tail base and short scribbles. See docs/labrids.md.
export const bridledParrotfish = profile({
  name: "Bridled parrotfish",
  scientificName: "Scarus frenatus",
  form: "beaked",
  height: 0.98,
  width: 1.04,
  stroke: [0.053, 0.554],
  length: 0.36,
  count: 2,
  sites: [0, 1, 3, 4, 5, 24, 25, 26, 27, 38, 39],
  reefRange: [4, 28],
  homeRadius: 2.74,
  cruiseSpeed: 0.351,
  graze: true,
  paint: `
  color=mix(vec3(.675,.851,.627),vec3(.149,.333,.314),smoothstep(-.275,-.194,x));
  if(x>-.208)color=mix(color,vec3(.322,.678,.565),spot(.119,abs(fract(28.*y+.22*sin(53.*x))-.5)));
  if(x>.417)color=vec3(.169,.678,.455);
`,
});

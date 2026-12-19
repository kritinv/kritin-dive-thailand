import { profile } from "./profile.js";

// Six tapering dark bars and pink rays from the eye. See docs/labrids.md.
export const sixbarWrasse = profile({
  name: "Sixbar wrasse",
  scientificName: "Thalassoma hardwicke",
  form: "forked",
  height: 1.03,
  width: 1.03,
  stroke: [0.052, 0.43],
  length: 0.16,
  count: 3,
  sites: [0, 1, 2, 3, 4, 8, 20, 22, 24, 25, 26, 27, 28],
  reefRange: [2, 18],
  homeRadius: 2.23,
  cruiseSpeed: 0.346,
  graze: true,
  paint: `
  color=vec3(.510,.847,.710);
  float tip=y+.16*x+.014;
  if(x>-.31&&x<.241&&tip>0.)color=mix(color,ink,spot(min(.26,tip*2.4),abs(fract((x+.264)*11.+.5)-.5)));
  if(x>.215)color=mix(color,vec3(.933,.502,.533),spot(.012,abs(abs(y-.039)-.56*abs(x-.319))));
`,
});

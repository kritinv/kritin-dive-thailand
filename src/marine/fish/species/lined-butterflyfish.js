import { reefResident, butterflyBody } from "../fish-families.js";

export const lined = reefResident({
  name: "Lined butterflyfish",
  scientificName: "Chaetodon lineolatus",
  fieldMarks:
    "A broad black eye band, narrow vertical lines and a dark patch near the tail",
  gait: ["reef", 0.075, 0.48, 0.141],
  build: butterflyBody,
  length: 0.239,
  count: 2,
  paint: `
  color=mix(ivory,ink,spot(.086,abs(fract((x+.017*y)*22.)-.5)));
  float rear=x-.68*y-.97*y*y;
  if(rear<-.155)color=ink;
  if(rear<-.256 || x<-.323 || skinSection>.5)color=lemon;
  if(x>.183)color=mix(ivory,ink,spot(.074,abs(x-.309+.067*y)));
  color=mix(color,ivory,spot(.027,length(p.xy-vec2(.295,.158))));
  color=eye(color,(p.xy-vec2(.302,.068))/.036);
`,
});

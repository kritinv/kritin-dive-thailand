import { reefResident } from "../fish-families.js";
import { humpback } from "./anatomy.js";

// https://fishesofaustralia.net.au/home/species/4661
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Humpback grouper",
  scientificName: "Chromileptes altivelis",
  fieldMarks:
    "The head rises into a steep hump behind the eyes. Black circular spots extend onto the fins of this pale juvenile.",
  length: 0.191,
  count: 1,
  sites: [0, 3, 24, 25],
  reefRange: [6, 25],
  homeRadius: 1.41,
  cruiseSpeed: 0.155,
  build: humpback,
  gait: ["grouper", 0.09, 0.65, 0.173],
  hovering: true,
  paint: `
  color=mix(vec3(.851,.879,.831),ivory,.61+.26*mottling(p.xy*14.));
  vec2 rows=p.xy*vec2(7.,7.8);
  rows.x+=.5*floor(rows.y);
  vec2 index=floor(rows);
  vec2 offset=vec2(hashSpot(index),hashSpot(index.yx+3.))-.5;
  float dots=length(fract(rows)-.5+.42*offset);
  color=mix(color,ink,spot(.138+.032*offset.y,dots));
  if(x>.398)color=mix(color,ink,spot(.005,abs(y+.054-.212*(x-.43))));
  color=eye(color,(p.xy-vec2(.336,.023))/.031);
`,
});

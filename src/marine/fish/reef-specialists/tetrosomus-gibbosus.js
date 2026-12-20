import { reefResident } from "../fish-families.js";
import { turretfish } from "./anatomy.js";

// https://fishesofaustralia.net.au/home/species/843
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Humpback turretfish",
  scientificName: "Tetrosomus gibbosus",
  fieldMarks:
    "A single spike caps a high triangular ridge. Blotches darken the lower edge of the patterned shell.",
  length: 0.184,
  count: 1,
  sites: [20, 21, 23, 28],
  reefRange: [7, 23],
  homeRadius: 1.42,
  cruiseSpeed: 0.112,
  build: turretfish,
  gait: ["boxfish", 0.019, 0.72, 0.195],
  hovering: true,
  paint: `
  vec2 tiles=p.xy*vec2(14.,15.);
  tiles.x+=.5*mod(floor(tiles.y),2.);
  vec2 cell=abs(fract(tiles)-.5);
  float scaleEdge=max(cell.x,.5*cell.x+.866*cell.y);
  color=mix(vec3(.811,.753,.645),vec3(.521,.44,.347),smoothstep(.352,.46,scaleEdge));
  float patches=smoothstep(-.118,.154,mottling(p.xy*vec2(9.,7.)));
  color=mix(color,vec3(.251,.198,.149),patches*(1.-smoothstep(-.109,.016,y)));
  if(x<-.287||skinSection>.5)color=mix(color,ivory,.43);
  color=eye(color,(p.xy-vec2(.327,.052))/.037);
`,
});

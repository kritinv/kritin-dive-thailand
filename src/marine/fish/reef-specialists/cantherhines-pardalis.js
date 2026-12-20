import { reefResident } from "../fish-families.js";
import { filefish } from "./anatomy.js";

// https://fishesofaustralia.net.au/home/species/798
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Honeycomb filefish",
  scientificName: "Cantherhines pardalis",
  fieldMarks:
    "A white spot sits behind the soft dorsal fin. A honeycomb pattern gives way to violet lines on the cheek.",
  length: 0.211,
  count: 1,
  sites: [3, 8, 20, 24],
  reefRange: [5, 25],
  homeRadius: 1.75,
  cruiseSpeed: 0.156,
  build: filefish(false),
  gait: ["trigger", 0.032, 0.53, 0.142],
  graze: true,
  paint: `
  vec2 tiles=p.xy*vec2(12.,14.);
  tiles.x+=.5*mod(floor(tiles.y),2.);
  vec2 cell=abs(fract(tiles)-.5);
  float scaleEdge=max(cell.x,.48*cell.x+.86*cell.y);
  color=mix(vec3(.403,.475,.53),vec3(.129,.176,.21),smoothstep(.312,.453,scaleEdge));
  if(x>.217)color=mix(vec3(.38,.31,.28),vec3(.441,.43,.711),spot(.137,abs(fract((y+.51*x)*31.)-.5)));
  color=mix(color,ivory,spot(.018,length(p.xy-vec2(-.279,.039))));
  if(x<-.35||skinSection>1.5)color=vec3(.661,.559,.357);
  color=eye(color,(p.xy-vec2(.21,.103))/.024);
`,
});

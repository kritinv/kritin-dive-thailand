import { reefResident, damselBody } from "../fish-families.js";

// https://fishesofaustralia.net.au/home/species/318
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Saddleback anemonefish",
  scientificName: "Amphiprion polymnus",
  fieldMarks:
    "A white saddle reaches into the soft dorsal fin. The white tail margin separates it from the yellow-tailed Sebae anemonefish.",
  length: 0.088,
  count: 2,
  sites: [15, 17],
  reefRange: [3, 12],
  homeRadius: 0.56,
  cruiseSpeed: 0.094,
  build: damselBody(false, 0.185, 0.122, 0.012),
  gait: ["damsel", 0.094, 0.32, 0.159],
  hovering: true,
  paint: `
  color=mix(vec3(.99,.42,.087),vec3(.36,.142,.069),smoothstep(-.151,.018,y));
  if(x>.338||skinSection>1.5)color=vec3(.95,.417,.071);
  float band=spot(.041,abs(x-.25+.25*y));
  float saddle=spot(1.,length((p.xy-vec2(-.116,.194))/vec2(.082,.23)));
  color=mix(color,ivory,max(band,saddle));
  if(x<-.332)color=mix(vec3(.39,.15,.08),ivory,smoothstep(.459,.478,length(vec2(x,y*2.))));
  color=eye(color,(p.xy-vec2(.344,.05))/.038);
`,
});

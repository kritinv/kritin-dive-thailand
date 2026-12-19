import { reefResident, angelBody } from "../fish-families.js";

// Large Pomacanthus show swept dorsal tips and a bright rim on the gill cover.
export const blueRing = reefResident({
  name: "Blue-ringed angelfish",
  scientificName: "Pomacanthus annularis",
  fieldMarks:
    "A blue ring above the gills and curved blue stripes on a brown flank",
  gait: ["reef", 0.072, 0.51, 0.177],
  build: angelBody,
  length: 0.343,
  count: 2,
  paint: `
  color=mix(vec3(.758,.481,.151),vec3(.42,.218,.089),smoothstep(-.2,.22,y));
  float q=y-.756*(x-.213)*(x-.213)+.095;
  float arc=abs(fract(q*16.4)-.5);
  float mask=(1.-smoothstep(.145,.225,x))*(1.-smoothstep(.067,.166,q));
  color=mix(color,azure,spot(.129,arc)*mask);
  float ring=abs(length(p.xy-vec2(.136,.148))-.037);
  color=mix(color,azure,spot(.008,ring));
  color=mix(color,azure,spot(.012,abs(abs(y-.173*x+.052)-.063))*smoothstep(.141,.212,x));
  if(x<-.326 && abs(y)<.137)color=ivory;
  if(skinSection>1.5)color=vec3(.362,.259,.146);
  color=eye(color,(p.xy-vec2(.322,.064))/.032);
`,
});

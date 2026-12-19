import { leopardShark } from "../fish-geometry.js";

export const leopard = {
  name: "Leopard shark",
  build: leopardShark,
  period: 2.3,
  pattern: `
    float latitude = atan(y+.002,max(.0001,z));
    vec2 uv=vec2(x*38.,latitude*1.96);
    if (skinSection>.5 || x<-.06) uv=vec2(x,skinSection>1.5?z:y)*47.;
    float seed=hashSpot(floor(uv));
    float dots = spot(.12+seed*.17,length(fract(uv)-.5+.42*(vec2(seed,hashSpot(floor(uv)+.5))-.5)));
    vec3 color = vec3(.83,.69,.46)+.05*cos(8.*latitude);
    color=mix(color,vec3(.19,.13,.1),dots);
    if(x>-.08 && skinSection<.5) color=mix(vec3(.92,.9,.8),color,smoothstep(-.04,-.013,y));
    color+=.13*mottling(uv*3.);
    if(x>.44) color*=1.-.89*spot(.002,abs(y+.018)+max(0.,.468-x));
    if(z>.038) color=eye(color,(p.xy-vec2(.438,.01))/.009);
  `,
};

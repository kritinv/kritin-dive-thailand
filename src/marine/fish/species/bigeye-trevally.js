import { trevally } from "../fish-geometry.js";

// Caranx sexfasciatus. The lateral line curves behind the shoulder then
// straightens into dark scutes. The white tips belong to the median fins.
export const jack = {
  name: "Bigeye trevally",
  scientificName: "Caranx sexfasciatus",
  fieldMarks:
    "A black spot high on the gill cover and a dark row of scales near the tail",
  gait: ["trevally", 0.114, 0.41, 0.181],
  hunting: true,
  build: trevally,
  length: 0.54,
  period: 0.76,
  pattern: `
    vec3 color=mix(vec3(.86,.873,.845),vec3(.125,.271,.312),smoothstep(-.046,.144,y));
    if(skinSection<.5){
      float arch=smoothstep(-.126,.11,x);
      float flank=y-.060*arch+.007*smoothstep(.16,.29,x);
      float shimmer=mottling(vec2(17.*x,68.*y)+hueShift*3.);
      color+=vec3(.037,.071,.094)*shimmer;
      color+=.061*spot(.0031,abs(flank))*(1.-smoothstep(.18,.27,x));
      // A slightly swept row of raised scutes, softened at grazing angles.
      float keel=spot(.006,abs(flank))*(1.-smoothstep(-.17,-.047,x));
      float spine=cos(944.*x+abs(flank)*147.)*(1.-smoothstep(.002,.007,fwidth(x)));
      color*=1.-keel*(.34-.115*spine);
      color+=vec3(.026,.053,.062)*spot(.008,abs(flank+.012));
      float edge=x-.251-1.34*y*y-.013*smoothstep(.015,.088,y);
      float gill=1.-smoothstep(.059,.115,abs(y));
      color+=gill*(.083*spot(.005,abs(edge-.011))-.24*spot(.0023,abs(edge)));
      color*=1.-.896*spot(.011,length((p.xy-vec2(.276,.067))*vec2(1.,1.37)));
      vec2 socket=(p.xy-vec2(.363,.023))/.027;
      color*=1.-.21*spot(1.61,length(socket));
      color=eye(color,socket);
      color*=1.-.68*spot(.003,length((p.xy-vec2(.436,.011))*vec2(1.,1.49)));
      if(x>.401)color+=.09*spot(.0035,abs(y+.044-.192*(x-.39)));
    }else{
      float sail=skinSection<1.5&&x>-.273?1.:0.;
      float finTip=sail*smoothstep(.192,.224,abs(y));
      color=mix(vec3(.163,.202,.213),vec3(.478,.51,.505),.89*smoothstep(-.44,.18,x));
      color=mix(color,vec3(.934,.962,.89),finTip);
    }
  `,
};

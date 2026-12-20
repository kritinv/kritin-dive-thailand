import { bigeyeTrevally } from "../fish-geometry.js";

// Caranx sexfasciatus. The lateral line curves behind the shoulder then
// straightens into dark scutes. The white tips belong to the median fins.
// Profile reference and credit in docs/photographs.csv, caranx-sexfasciatus.jpg
// https://commons.wikimedia.org/wiki/File:Bigeye_trevally_BoraBora.jpg
// https://www.fishbase.org/summary/1917
// https://www.museum.kagoshima-u.ac.jp/staff/motomura/ThaiFG_low.pdf#page=127
export const jack = {
  name: "Bigeye trevally",
  scientificName: "Caranx sexfasciatus",
  fieldMarks:
    "A black spot high on the gill cover and a dark row of scales near the tail",
  gait: ["trevally", 0.114, 0.41, 0.181],
  hunting: true,
  build: bigeyeTrevally,
  length: 0.54,
  period: 0.76,
  pattern: `
    vec3 color=mix(vec3(.87,.888,.86),vec3(.16,.32,.34),smoothstep(-.035,.145,y));
    if(skinSection<.5){
      float arch=smoothstep(-.026,.163,x);
      float flank=y-.051*arch+.009*smoothstep(.16,.26,x);
      float shimmer=mottling(vec2(17.*x,68.*y)+hueShift*3.);
      color+=vec3(.037,.071,.094)*shimmer;
      // About 31 overlapping scutes along the straight posterior line.
      float keel=1.-smoothstep(-.096,.023,x);
      float spine=cos(571.*x+abs(flank)*162.)*(1.-smoothstep(.003,.011,fwidth(x)));
      float scale=spot(.007+.0025*spine,abs(flank));
      color*=1.-keel*scale*(.37-.13*spine);
      color+=.093*spot(.0025,abs(flank-.005))*(1.-smoothstep(.18,.255,x));
      color+=vec3(.026,.053,.062)*spot(.008,abs(flank+.011));
      // Rounded opercular margin, a dark spot smaller than the pupil
      // and a pearly crescent over the back of the eye.
      float edge=x-.243-2.79*(y+.018)*(y+.018);
      float gill=1.-smoothstep(.059,.108,abs(y+.02));
      color+=gill*(.109*spot(.007,abs(edge-.013))-.19*spot(.0026,abs(edge)));
      color*=1.-.89*spot(.008,length((p.xy-vec2(.264,.052))*vec2(1.,1.41)));
      vec2 socket=(p.xy-vec2(.386,.008))/.024;
      float orbit=length(socket);
      color+=.11*spot(.16,abs(orbit-1.32))-.22*spot(1.23,orbit);
      color=eye(color,socket);
      float lid=spot(.97,orbit)*(1.-smoothstep(-.95,-.54,socket.x));
      color=mix(color,vec3(.67,.78,.75),.37*lid);
      color*=1.-.65*spot(.0034,length((p.xy-vec2(.45,-.009))*vec2(1.,1.53)));
      // Follow the projecting lip back to the rear margin of the eye.
      float jaw=y+.045+.032*(1.-smoothstep(.37,.494,x));
      float jawEnd=smoothstep(.348,.379,x);
      float chin=1.-smoothstep(.383,.49,x);
      color+=jawEnd*(.122*spot(.004,abs(jaw+.007))
        -.63*spot(.0026,abs(jaw))-.19*chin*spot(.0023,abs(jaw-.009)));
    }else{
      float paired=step(1.5,skinSection);
      float finTip=(1.-paired)*step(-.27,x)*smoothstep(.94,.99,y>0.?y/.205:-y/.184);
      color=mix(vec3(.234,.274,.29),vec3(.53,.591,.59),smoothstep(-.44,.13,x));
      color+=vec3(.063,.082,.069)*paired+.086*smoothstep(.05,.16,-y);
      color=mix(color,vec3(.934,.962,.89),finTip);
    }
  `,
};

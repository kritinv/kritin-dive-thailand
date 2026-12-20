import { whaleShark } from "../fish-geometry.js";

export const whale = {
  name: "Whale shark",
  scientificName: "Rhincodon typus",
  build: whaleShark,
  period: 1 / 0.41,
  spine: {
    hz: 0.41,
    size: 5.3,
    idle: 0.42,
    range: 0.62,
    shoulder: 0.275,
    head: 0.083,
    wave: 6.68,
    flex: 0.59,
    blade: 0.24,
    turn: 0.84,
    finRoot: 0.066,
    finLength: 0.156,
  },
  pattern: `
    // The saddle pattern wraps over the back. Keep the two flanks
    // distinct and let the rows close together toward the tail.
    float latitude=atan(y+.005,max(.0001,z));
    float top=atan(p.z,y+.005);
    float taper=smoothstep(-.37,-.012,x);
    float hood=smoothstep(.327,.498,x);
    vec2 uv=vec2(x*40.+.38*sin(y*43.+x*23.),top*(1.36+1.89*taper));
    uv.y=mix(uv.y,p.z*45.,hood);
    if(skinSection>.5) uv=vec2(x,skinSection>1.5?z:y)*53.;
    uv+=vec2(hueShift*3.1,.085*sin(x*73.))+.126*sin(uv.yx*1.73);
    vec2 cell=floor(uv);
    float seed=hashSpot(cell);
    vec2 offset=fract(uv)-.5+.49*(vec2(seed,hashSpot(cell+2.))-.5);
    float grain=mottling(uv*6.)*.066+mottling(uv*2.1)*.086;
    float dots=spot(.098+.11*hashSpot(cell+13.),length(offset)+grain*.47);
    float bars=spot(.026,abs(fract(uv.x*.245+.042*sin(uv.y*2.))-.5));
    float crosshatch=spot(.019,abs(fract(uv.y*.5+.045*cos(uv.x))-.5));
    vec3 color=mix(vec3(.135,.211,.267),vec3(.341,.409,.44),.61-.37*sin(latitude));
    color+=grain+.104*mottling(uv*.56);
    if(skinSection<.5) color+=(.19*bars+.09*crosshatch)*(1.-hood);
    color=mix(color,vec3(.94,.937,.833),(.62+.29*seed)*dots);
    if (skinSection<.5) {
      float belly = smoothstep(-.66,-.21,latitude+.051*sin(97.*x));
      color=mix(vec3(.88,.885,.83),color,belly);
      float gill=(x-.226+2.35*y*y-.052*y)/.022;
      if (gill>-.5 && gill<4.5) {
        float d=fract(gill+.5)-.5;
        float edge=1.-smoothstep(.033,.059,abs(y+.006));
        color*=1.+edge*(.13*sin(d*6.283)-.72*spot(.065,abs(d)));
        color+=vec3(.10,.093,.077)*edge*spot(.053,abs(d-.18));
      }
      float mouth=abs(y+.005-.31*z*z)+1.65*max(0.,.493-x-.06*z);
      float ends=1.-smoothstep(.071,.086,z);
      float gape=1.-.56*smoothstep(.03,.082,z);
      color=mix(color,vec3(.68,.678,.61),ends*spot(.010*gape,mouth)*.62);
      color=mix(color,vec3(.037,.045,.058),ends*spot(.0048*gape,mouth));
      if(z>.064 && x>.4){
        vec2 socket=(p.xy-vec2(.455,.007))/.0059;
        color*=1.-.42*spot(1.9,length(socket));
        color=eye(color,socket);
        color*=1.-.86*spot(.0019,length((p.xy-vec2(.478,.005))*vec2(1.,1.5)));
      }
    }
  `,
};

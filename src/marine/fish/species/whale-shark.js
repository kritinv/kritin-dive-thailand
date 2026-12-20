import { whaleShark } from "../fish-geometry.js";

export const whale = {
  name: "Whale shark",
  scientificName: "Rhincodon typus",
  build: whaleShark,
  period: 1 / 0.41,
  spine: {
    // Sustained ram feeding separated by longer transit glides. Phase
    // follows each shark's own seed, including a second Losin encounter.
    feeding(t, seed) {
      const phase =
        t * 0.14 + 6 * seed - 2.48 + 0.34 * Math.sin(0.108 * t + seed);
      const ramp = Math.min(1, Math.max(0, (Math.cos(phase) - 0.37) / 0.36));
      return (
        0.014 +
        0.009 * Math.sin(t * 1.9 + seed) +
        ramp *
          ramp *
          (3 - 2 * ramp) *
          (0.948 + 0.021 * Math.sin(t * 0.77 + seed))
      );
    },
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
    // Rows on the mantle give way to smaller, scattered spots on the head.
    // Follow the curve of the snout into the lip to avoid stretching spots.
    float latitude=atan(y+.005,max(.0001,z));
    float top=atan(p.z,y+.005);
    float taper=smoothstep(-.37,-.012,x);
    float hood=smoothstep(.297,.445,x);
    float cheek=z*z/(.095*.095);
    float rim=x+cheek*(.003+.01*cheek*cheek);
    vec2 uv=vec2(x*48.+.19*sin(y*43.+x*23.),top*(1.22+2.81*taper));
    if(skinSection>.5) {
      uv=vec2(x,skinSection>1.5?p.z:y)*62.;
    }else{
      uv.x+=hood*(max(0.,x-.35)*11.+max(0.,.038-y)*36.);
      uv.y+=hood*(p.z*27.-top*.92);
    }
    uv+=vec2(hueShift*3.1,.085*sin(x*73.))+.097*sin(uv.yx*1.73);
    vec2 cell=floor(uv);
    float seed=hashSpot(cell);
    vec2 offset=fract(uv)-.5+(.43+hood*.19)*(vec2(seed,hashSpot(cell+2.))-.5);
    float grain=mottling(uv*5.5)*.052+mottling(uv*2.1)*.088;
    float radius=(.096+.105*hashSpot(cell+13.))*(1.-.23*hood);
    float dots=spot(radius,length(offset)+grain*.32);
    float bars=spot(.023,abs(fract(uv.x*.223+.025*sin(uv.y*1.4))-.5));
    float crosshatch=spot(.019,abs(fract(uv.y*.42+.024*cos(uv.x))-.5));
    vec3 color=mix(vec3(.118,.196,.252),vec3(.335,.406,.423),.58-.36*sin(latitude));
    color+=grain+.107*mottling(uv*.56);
    if(skinSection<.5) color+=(.146*bars+.084*crosshatch)*(1.-hood);
    float markings=skinSection>.5?1.:1.-smoothstep(.478,.497,rim);
    color=mix(color,vec3(.87,.869,.789),(.56+.34*seed)*dots*markings);
    if (skinSection<.5) {
      float belly = smoothstep(-.67,-.225,latitude+.038*sin(97.*x));
      color=mix(vec3(.83,.838,.799)+grain*.65,color,belly);
      float gill=(x-.226+2.35*y*y-.052*y)/.022;
      if (gill>-.5 && gill<4.5) {
        float d=fract(gill+.5)-.5;
        float edge=1.-smoothstep(.033,.059,abs(y+.006));
        color*=1.+edge*(.13*sin(d*6.283)-.72*spot(.065,abs(d)));
        color+=vec3(.10,.093,.077)*edge*spot(.053,abs(d-.18));
      }
      if(x>.38){
        // Cream lower jaw, a raised orbital rim and a narrow nasal fold.
        float jawShade=smoothstep(.372,.49,rim)*(1.-smoothstep(-.025,.001,y-.0016*cheek));
        color=mix(color,vec3(.748,.778,.757)+grain,jawShade);
        float lip=smoothstep(.494,.5,rim);
        color=mix(color,vec3(.61,.612,.553)+grain,lip*.78);
        if(z>.074 && skinSection>=0.){
          vec2 socket=(p.xy-vec2(.455,.005))*vec2(1.,1.22)/.0036;
          float d=length(socket);
          color=mix(color,vec3(.116,.169,.198),.60*spot(1.86,d));
          color+=vec3(.11,.098,.074)*spot(.26,abs(d-1.43));
          color=eye(color,socket)*mix(.76,1.,smoothstep(.94,1.14,d));
          vec2 nostril=vec2((z-.081)*.76,(y-.009)*1.45+.55*(z-.081));
          nostril.y+=104.*nostril.x*nostril.x;
          float fold=length(nostril*vec2(.62,1.32));
          color*=1.+(.13*spot(.00055,abs(fold-.0023))-.83*spot(.00185,fold))*smoothstep(.481,.495,rim);
        }
        if(skinSection<0.){
          float light=smoothstep(.454,.5,rim);
          float pleats=.012*sin(1280.*z+167.*x+48.*y)+grain*.47;
          vec3 tissue=mix(vec3(.022,.025,.037),vec3(.237,.215,.225)+pleats,light*light*light);
          color=mix(color,tissue,smoothstep(0.,1.,-skinSection));
        }
      }
    }
  `,
};

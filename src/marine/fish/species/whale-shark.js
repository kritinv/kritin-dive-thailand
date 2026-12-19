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
    // Rings of spots on dark skin, interrupted by lighter transverse bars.
    float latitude = atan(y+.005, max(.0001,z));
    vec2 uv = vec2(x*44., latitude*3.7);
    if (skinSection>.5) uv = vec2(x, skinSection>1.5 ? z : y)*48.;
    float grain = mottling(uv*8.)*.072 + mottling(uv*3.)*.078;
    uv += .095 * sin(uv.yx*1.67) + grain;
    float seed = hashSpot(floor(uv));
    vec2 offset = fract(uv)-.5+.34*(vec2(seed,hashSpot(floor(uv)+2.))-.5);
    float dots = spot(.108 + seed*.125, length(offset));
    float bars = spot(.024,abs(fract(uv.x*.24+.057*sin(uv.y*.5))-.5));
    vec3 color = mix(vec3(.17,.26,.28),vec3(.37,.44,.46),.5-.27*sin(latitude));
    color += .177*bars + .043*sin(x*61.+y*18.)*cos(y*107.-z*98.);
    color = mix(color,vec3(.93,.95,.91),(.67+seed*.23)*dots);
    if (skinSection<.5) {
      float belly = smoothstep(-.66,-.21,latitude+.051*sin(97.*x));
      color=mix(vec3(.88,.885,.83),color,belly);
      float gill=(x-.237+2.95*y*y-.025*y)/.021;
      if (gill>-.5 && gill<4.5) {
        float d=fract(gill+.5)-.5;
        float edge=1.-smoothstep(.029,.05,abs(y+.006));
        color*=1.+edge*(.36*sin(d*6.283)-.73*spot(.075,abs(d)));
      }
    }
    color += grain + .081*mottling(uv*.61);
    if (x>.45) color=mix(color,vec3(.047,.057,.066),spot(.0065,abs(y+.007-z*z*.58)+max(0.,.476-x)));
    if (z>.07 && x>.422) color=eye(color,(p.xy-vec2(.448,.008))/.0048);
  `,
};

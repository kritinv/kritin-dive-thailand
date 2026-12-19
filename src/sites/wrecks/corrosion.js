// Share millimetre-scale pits between the wrecks. The larger patterns
// of chipped paint and rust vary by vessel.
export const corrosion = `
  vec2 pitHash(vec2 c) {
    vec3 h = fract(c.xyx * vec3(.1031,.1099,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.xx+h.yz)*h.zy);
  }
  // A second surface scale in millimetres resolves the broken edges
  // of corrosion, calcareous rings and channels between patches.
  vec3 hullPores(vec2 uv) {
    vec2 cell=floor(uv), local=fract(uv);
    float closest=10.,second=10.,variation=0.;
    for(int j=-1;j<=1;j++){
      for(int i=-1;i<=1;i++){
        vec2 offset=vec2(float(i),float(j));
        vec2 seed=pitHash(cell+offset);
        vec2 delta=offset+seed*.92+.04-local;
        float d=dot(delta,delta);
        if(d<closest){
          second=closest;closest=d;variation=seed.x;
        } else second=min(second,d);
      }
    }
    return vec3(sqrt(closest),sqrt(second)-sqrt(closest),variation);
  }
  float pitRelief(vec2 steelUV, vec3 grain, inout vec3 coating) {
    float footprint=max(length(dFdx(steelUV)),length(dFdy(steelUV)));
    float closeup=1.-smoothstep(.0005,.003,footprint);
    float relief=0.;
    // Larger colonies of tube worms and barnacles on exposed steel.
    // Staggered calcified lips are still legible from a few metres.
    float colonies=1.-smoothstep(.007,.031,footprint);
    if(colonies>0.){
      vec2 bed=mat2(.87,.49,-.49,.87)*steelUV*12.4;
      bed+=.27*sin(1.38*bed.yx)+.16*sin(.69*bed);
      vec2 cluster=pitHash(floor(bed));
      vec2 delta=fract(bed)-.5+.32*(cluster-.5);
      float d=length(delta);
      float scale=.079+.154*cluster.y;
      float width=.041+footprint*5.;
      float lip=1.-smoothstep(.023,.082+width,abs(d-scale));
      float pore=1.-smoothstep(scale*.32,scale,d);
      float density=.81*colonies*smoothstep(.41,.73,grain.g*.81+cluster.x*.45);
      float lime=density*(lip-.96*pore);
      coating*=1.+.66*lime;
      coating+=density*lip*vec3(.48,.33,.19);
      relief+=.91*lime;
    }
    if(closeup>.0){
      vec2 detailUV=steelUV*136.+grain.bg*.29;
      vec3 pit=hullPores(detailUV);
      float grit=pitHash(floor(steelUV*3300.)).x-.5;
      float width=.083+119.*footprint;
      float cavity=1.-smoothstep(.033,.11+width,pit.x);
      float rim=1.-smoothstep(.024,width,abs(pit.x-.227));
      float fissure=1.-smoothstep(.004,width,pit.y);
      float tube=smoothstep(.56,.91,pit.z);
      relief+=(.17*grit+.29*(pit.z-.5)-.21*fissure-.68*cavity+.51*rim*tube)*closeup;
      coating*=max(.18,1.+relief);
      coating=mix(coating,vec3(1.03,.75,.53),.66*tube*rim*closeup);
    }
    return relief;
  }
`;

// Plate coordinates stay in metres regardless of the dimensions of the
// meshes. Fading small features by pixel footprint avoids flickering at a
// distance. The torch and the caustics still light the perturbed normal.
export const paintFlakes = `
  #include <normal_fragment_maps>
  {
    vec3 face=abs(normalize(cross(dFdx(steelPos),dFdy(steelPos))));
    vec2 uv=face.y>.68?steelPos.xz:(face.x>face.z?steelPos.zy:steelPos.xy);
    float px=max(length(dFdx(uv)),length(dFdy(uv)));
    float visible=1.-smoothstep(.012,.062,px);
    vec3 grain=texture2D(map,uv*5.76).rgb;
    vec3 drip=texture2D(map,uv*vec2(2.3,.22)+.031*grain.gb).rgb;
    vec3 flakes=texture2D(map,uv*.83+drip.bg*.036).rgb;
    float bare=flakes.g*.56+grain.b*.25+drip.g*.19;
    float peel=smoothstep(.35,.48,bare);
    // Large areas of washed-out paint and streaks beneath rust patches
    // break up the high frequency details on the broad hull plates.
    vec3 wash=texture2D(map,uv*.101+drip.gb*.014).rgb;
    float oxide=smoothstep(.22,.47,wash.g*.81+drip.g*.19);
    vec3 layer=mix(vec3(1.25,.6,.24),vec3(1.14,1.15,1.),peel);
    layer*=mix(vec3(1.1,.73,.44),vec3(.99,1.05,.97),oxide);
    layer*=.91+.32*wash.r;
    layer+=vec3(.23,.178,.086)*smoothstep(.42,.56,wash.b*.63+drip.g*.37);
    layer*=.71+.48*grain.g+.27*drip.b;
    float edge=1.-smoothstep(.004,.036+px,abs(bare-.43));
    layer*=1.-.35*edge*visible;
    float relief=pitRelief(uv,grain,layer)+visible*(.31*peel-.17*edge+.24*grain.g);
    // Lap joints with staggered ends. Keep fine rivet detail on the
    // shell plating, not on look-through gaps or instrument faces.
    float across=face.y>.68?steelPos.x:steelPos.y;
    float along=face.y>.68||face.x>face.z?steelPos.z:steelPos.x;
    float seam=abs(fract(across*.89+drip.g*.004)-.5);
    float vertical=abs(fract(along*.28+.42*floor(across*.89))-.5)*3.17;
    float border=1.-smoothstep(.002,.012+px,min(seam,vertical));
    float rivet=length(vec2(seam-.038,abs(fract(along*5.)-.5)*.2));
    float bolt=1.-smoothstep(.007,.017+px,rivet);
    float detail=visible*smoothstep(.91,.997,max(face.x,max(face.y,face.z)));
    relief+=detail*(.53*bolt-.44*border);
    layer*=1.+detail*(.57*bolt-.43*border);
    diffuseColor.rgb*=layer;
    normal=normalize(normal-vec3(dFdx(relief),dFdy(relief),0.)*.91);
  }`;

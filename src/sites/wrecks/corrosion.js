// Share millimetre-scale pits between the wrecks. The larger patterns
// of chipped paint and rust vary by vessel.
export const corrosion = `
  vec2 pitHash(vec2 c) {
    vec3 h = fract(c.xyx * vec3(.1031,.1099,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.xx+h.yz)*h.zy);
  }
  // Resolve a whole patch of shell growth first. Only a fraction of
  // the steel hosts colonies, with both juveniles and larger shells.
  float shellPatch(vec2 uv) {
    vec2 c=floor(uv), f=fract(uv);
    f*=f*(3.-2.*f);
    return mix(mix(pitHash(c).y,pitHash(c+vec2(1.,0.)).y,f.x),
               mix(pitHash(c+vec2(0.,1.)).y,pitHash(c+1.).y,f.x),f.y);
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
      float patchiness=shellPatch(bed*vec2(.29,.18)+grain.bg*.19);
      float crust=smoothstep(.48,.73,patchiness+grain.g*.13);
      float film=colonies*crust;
      coating*=mix(vec3(1.),vec3(.79,.87,.65),film);
      relief+=film*(.19+.34*grain.g);
      bed+=.22*sin(1.38*bed.yx)+.16*sin(.69*bed);
      vec2 cluster=pitHash(floor(bed));
      vec2 delta=fract(bed)-.5+.24*(cluster-.5);
      float scale=.09+.126*cluster.y;
      // Offset a smaller shell against the larger one's foot. Keep
      // both inside the cell, including the shadow around each base.
      vec2 bud=delta-vec2(sign(cluster.x-.5)*.19,(cluster.y-.5)*.31);
      float d=min(length(delta),length(bud)*1.77);
      float width=.041+footprint*5.;
      float lip=1.-smoothstep(.023,.057+width,abs(d-scale));
      float pore=1.-smoothstep(scale*.27,scale,d);
      float foot=1.-smoothstep(.018,width,abs(d-scale-.078));
      float density=film*smoothstep(.04,.6,cluster.x+grain.g*.43);
      float lime=density*(lip-.96*pore);
      coating*=1.+.74*lime-.49*density*foot;
      coating+=density*lip*vec3(.58,.44,.27);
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
      float micro=(.17*grit+.29*(pit.z-.5)-.21*fissure-.68*cavity+.51*rim*tube)*closeup;
      relief+=micro;
      coating*=max(.18,1.+micro);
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
    vec4 drip=texture2D(map,uv*vec2(2.3,.22)+.031*grain.gb);
    vec4 flakes=texture2D(map,uv*.83+drip.bg*.036);
    float bare=flakes.g*.56+grain.b*.25+drip.g*.19;
    // The oxide front follows the long-wavelength corrosion field.
    // Vertical runoff and torn edges disturb it at smaller scales.
    float wear=.81*flakes.a+.19*drip.a+.19*(.42-bare);
    float blur=min(.15,.52*fwidth(wear));
    float peel=1.-smoothstep(.49-blur,.545+blur,wear);
    // Large areas of washed-out paint and streaks beneath rust patches
    // break up the high frequency details on the broad hull plates.
    vec3 wash=texture2D(map,uv*.101+drip.gb*.014).rgb;
    float oxide=smoothstep(.22,.47,wash.g*.81+drip.g*.19);
    vec3 layer=mix(vec3(1.25,.6,.24),vec3(1.14,1.15,1.),peel);
    layer*=mix(vec3(1.1,.73,.44),vec3(.99,1.05,.97),oxide);
    layer*=.91+.32*wash.r;
    layer+=vec3(.23,.178,.086)*smoothstep(.42,.56,wash.b*.63+drip.g*.37);
    layer*=.71+.48*grain.g+.27*drip.b;
    // A curled lip of surviving paint, the shadow beneath it, then a
    // second ledge of exposed orange scale on the darker substrate.
    float lift=1.-smoothstep(.007,.055+blur,abs(wear-.464));
    float cut=1.-smoothstep(.009,.054+blur,abs(wear-.546));
    float scaleEdge=1.-smoothstep(.018,.078+blur,abs(wear-.633));
    float sharp=visible*(1.-smoothstep(.045,.16,blur));
    layer*=1.+sharp*(.45*lift-.6*cut);
    layer+=sharp*scaleEdge*vec3(.53,.19,.042);
    float relief=pitRelief(uv,grain,layer)+visible*(.51*peel+.18*grain.g)
                 +sharp*(.55*lift-.37*cut+.33*scaleEdge);
    // Lap joints with staggered ends. Keep fine rivet detail on the
    // shell plating, not on look-through gaps or instrument faces.
    float across=face.y>.68?steelPos.x:steelPos.y;
    float along=face.y>.68||face.x>face.z?steelPos.z:steelPos.x;
    float row=across*.89+drip.g*.004;
    float seam=abs(fract(row)-.5);
    float vertical=abs(fract(along*.28+.42*floor(row+.5))-.5)*3.17;
    float border=1.-smoothstep(.002,.012+px,min(seam,vertical));
    float rivet=length(vec2(seam-.038,abs(fract(along*5.)-.5)*.2));
    float bolt=1.-smoothstep(.004,.018+px,rivet);
    float collar=1.-smoothstep(.002,.009+px,abs(rivet-.019));
    float detail=visible*smoothstep(.91,.997,max(face.x,max(face.y,face.z)));
    relief+=detail*(1.29*bolt-.25*collar-.81*border);
    layer*=1.+detail*(.57*bolt-.41*collar-.57*border);
    diffuseColor.rgb*=layer;
    // Convert a 4 mm height unit to the tangent plane using the view
    // derivatives. Unlike a screen-space offset, the slope stays put
    // as a diver turns or closes in. Bound it at grazing silhouettes.
    vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition);
    vec3 rx=cross(dy,normal), ry=cross(normal,dx);
    float det=dot(dx,rx);
    vec3 slope=(dFdx(relief)*rx+dFdy(relief)*ry)
               *(.004*sign(det)/max(abs(det),1.e-9));
    normal=normalize(normal-slope*inversesqrt(1.+dot(slope,slope)*1.65));
  }`;

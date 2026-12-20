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
    // Runoff follows the plate's long axis on deck and drops down the
    // sides. Iron scale breaks through in narrow veins inside the stain.
    vec2 bed=mat2(.87,.49,-.49,.87)*steelUV*12.4;
    float shellCover=0.;
    float exposed=1.;
    float weather=1.-smoothstep(.024,.075,footprint);
    if(weather>0.){
      float patchiness=shellPatch(bed*vec2(.25,.16)+grain.bg*.13);
      vec2 run=steelUV*vec2(8.6,.76)+vec2(.24*patchiness,.55*grain.b);
      float rust=shellPatch(run);
      float stain=weather*smoothstep(.51,.84,rust+.12*(.5-grain.g));
      float iron=stain*smoothstep(.68,.93,rust)*(.48+.7*grain.r);
      coating*=mix(vec3(1.),vec3(1.06,.61,.41),stain);
      coating+=vec3(.26,.083,.018)*iron;
      relief+=.31*iron-.17*stain;

      // Taper fine runners away from the older, wider growth fronts.
      // Keep the shadow and ivory growing edge attached to the same
      // warped contour, even as the smallest branches blend away.
      float resolved=1.-smoothstep(.008,.036,footprint);
      float runners=shellPatch(bed*vec2(.63,.78)+vec2(.67*rust,.51*patchiness));
      float root=abs(patchiness-.51+.21*(runners-.5));
      float reach=1.-smoothstep(.064,.29,root);
      float fork=abs(runners-.48+.12*(grain.b-.34));
      float limb=1.-smoothstep(.016,.077+footprint,root);
      float tips=resolved*reach*(1.-smoothstep(.01,.088*reach+.028,fork));
      float crust=smoothstep(.53,.76,patchiness+.11*grain.g);
      float mat=weather*max(crust,.88*max(limb,tips));
      shellCover=max(smoothstep(.46,.72,patchiness+.14*grain.g),.85*max(limb,tips));
      exposed-=.63*mat;
      float rim=resolved*(1.-smoothstep(.012,.054,abs(root-.069)));
      float shade=resolved*(1.-smoothstep(.014,.067,abs(root-.123)));
      vec3 mantle=mix(vec3(.57,.79,.51),vec3(1.19,.54,.42),
                      smoothstep(.31,.7,rust+.19*(grain.g-.5)));
      coating*=mix(vec3(1.),mantle,mat*.79);
      coating*=1.-.28*shade*(1.-crust);
      coating+=vec3(.31,.24,.14)*(rim*.68+tips*.52);
      relief+=mat*(.43+.38*grain.g)+.23*rim-.14*shade;
    }
    // Offset a juvenile against each larger shell. Choose its local
    // frame before shading the ridged skirt and recessed opening.
    float colonies=1.-smoothstep(.004,.019,footprint);
    if(colonies>0.){
      bed+=.27*sin(1.38*bed.yx)+.19*sin(.69*bed)+.06*grain.gb;
      vec2 cluster=pitHash(floor(bed));
      vec2 delta=fract(bed)-.5+.27*(cluster-.5);
      float scale=.087+.119*cluster.y;
      vec2 bud=(delta-vec2(sign(cluster.x-.5)*.193,(cluster.y-.5)*.28))*(1.58+.83*cluster.x);
      vec2 p=cluster.y>.32 && dot(bud,bud)<dot(delta,delta)?bud:delta;
      p.x+=p.y*(cluster.x-.5)*.48;
      p.y*=1.+.26*(cluster.y-.5);
      float radius=length(p);
      float x=p.x/max(.001,radius);
      float rib=x*(4.*x*x-3.);
      rib=rib*rib*(1.-smoothstep(.0014,.005,footprint));
      float d=radius*(1.+.083*rib+.15*(grain.g-.41));
      float width=.019+footprint*5.;
      float lip=1.-smoothstep(.008,.033+width,abs(d-scale*.81));
      float skirt=1.-smoothstep(scale*.67,scale*1.23+width,d);
      float pore=1.-smoothstep(scale*.29,scale*.7+width*.6,length(p*vec2(1.,1.35)));
      float foot=1.-smoothstep(.009,.031+width,abs(d-scale*1.26));
      float density=colonies*shellCover*smoothstep(.04,.6,cluster.x+grain.g*.43);
      // Pits in the underlying steel stop at the shell, including the mouth.
      exposed*=1.-density*skirt;
      float lime=density*(.62*lip+skirt*(.34+.36*rib)-1.24*pore);
      coating*=max(.14,1.+.68*lime-.42*density*foot);
      coating+=density*(lip+.18*skirt)*(1.-pore)*vec3(.76,.65,.45);
      relief+=1.29*lime-.25*density*foot;
    }
    if(closeup>.0){
      vec2 detailUV=steelUV*136.+grain.bg*.29;
      vec3 pit=hullPores(detailUV);
      float grit=(pitHash(floor(steelUV*1890.)).x-.5)*
        (1.-smoothstep(.00023,.00057,footprint));
      float width=.083+119.*footprint;
      float radius=.158+.132*pit.z+.07*(grain.b-.35);
      float cavity=1.-smoothstep(.03,radius+width*.62,pit.x);
      float rim=1.-smoothstep(.024,width,abs(pit.x-radius));
      float fissure=1.-smoothstep(.004,width,pit.y);
      float tube=smoothstep(.56,.91,pit.z);
      float micro=(.17*grit+.18*(pit.z-.5)-.21*fissure-.68*cavity+.51*rim*tube)*closeup*exposed;
      relief+=.42*micro;
      coating*=max(.18,1.+micro);
      coating=mix(coating,vec3(1.03,.75,.53),.66*tube*rim*closeup*exposed);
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

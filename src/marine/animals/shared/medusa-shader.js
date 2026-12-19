export const vertex = `
  attribute vec2 tissue;
  uniform float time;
  uniform vec2 flow;
  varying vec2 st;
  varying vec2 organ;
  varying vec3 world, facing;
  void main(){
    float phase=float(gl_InstanceID)*2.399963;
    float cycle=time*PULSE+phase;
    // A narrow squeeze is followed by a longer elastic reopening. Feeding
    // folds move first near the body. Tips respond about a stroke later.
    vec3 p=position;
    float drop=max(0.,-p.y);
    float trailing=1.-exp(-drop*2.);
    float wave=cycle-drop*2.18;
    float contraction=pow(.5+.5*sin(wave),2.);
    float envelope=1.-trailing*.72;
    float width=1.-(.048+.17*smoothstep(.1,.5,length(p.xz)))*contraction*envelope;
    p.xz*=width;
    p.y+=contraction*(.095*p.y+.041)*envelope;
    float flutter=tissue.y+drop*5.-time*2.2;
    p.xz+=trailing*vec2(.036*cos(flutter)+.081*sin(wave),
                        .049*sin(flutter)+.058*cos(wave*.68));
    p.xz+=drop*vec2(.103*sin(time*.86-drop*.79+phase),.083*cos(time*.67-drop+phase));
    vec4 placed=instanceMatrix*vec4(p,1.);
    placed.xz+=flow*drop*length(instanceMatrix[0].xyz)*.77*trailing;
    world=placed.xyz;
    st=uv;
    organ=tissue;
    facing=mat3(instanceMatrix)*vec3(normal.x,normal.y*width,normal.z);
    gl_Position=projectionMatrix*viewMatrix*placed;
  }
`;

export function fragment(model) {
  return `
  varying vec2 st,organ;
  varying vec3 world,facing;
  uniform float density;
  float randomCell(vec2 p){
    vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  void main(){
    vec3 view=cameraPosition-world;
    float dist=length(view);
    vec3 eye=view/max(dist,.0001);
    vec3 n=normalize(facing);
    float side=abs(dot(eye,n));
    float edge=pow(1.-clamp(side,0.,1.),2.);
    float light=.77+.23*abs(dot(n,vec3(.31,.87,-.38)));
    float shine=pow(max(0.,dot(reflect(-eye,n),vec3(.31,.87,-.38))),28.);
    float grain=randomCell(floor(st*vec2(681.,417.)));
    vec3 pearl=vec3(.992,.983,.913);
    float opacity;
    vec3 color;
    if(organ.x<.5){
      float angle=6.2831853*st.x;
      float t=st.y;
      float veins=pow(abs(cos(angle*8.+sin(t*8.+angle*4.)*.14)),71.)*smoothstep(.1,.88,t);
      float margin=smoothstep(.951,.991,t);
      float seam=pow(abs(cos((t-.898)*16.)),22.)*smoothstep(.79,.91,t);
      float structure=.7*veins+.68*margin+.43*seam;

${model.bellPaint}
      color=mix(color,pearl,clamp(structure*.71+edge*.58,0.,1.));
      opacity+=structure*.37+edge*.53+grain*.058;
    }else if(organ.x<1.5){
      float hem=smoothstep(.68,.99,st.x);
      float striae=.5+.5*cos(st.x*44.+3.*sin(organ.y+st.y*59.));

${model.armPaint ?? "color=pearl;"}
      float embroidery=hem*(.64+.36*cos(st.y*462.+organ.y*5.+st.x*23.));
      color=mix(color,pearl,embroidery*.77);
      opacity=.34+.34*embroidery+.085*grain;
    }else if(organ.x<2.5){
      float bands=.5+.5*cos(st.y*406.+organ.y*7.);

${model.threadPaint ?? "color=mix(vec3(.854,.423,.18),pearl,bands*.51+grain*.46);"}
      opacity=.44+.23*bands-.15*st.y;
    }else if(organ.x<3.5){
      color=pearl;
      opacity=.23+.55*smoothstep(.81,.93,st.y);
    }else if(organ.x<4.5){
      color=mix(vec3(.918,.722,.507),pearl,grain);
      opacity=.28+edge*.29;

${model.stalkPaint ?? ""}
    }else{
      color=mix(vec3(.086,.094,.12),pearl,smoothstep(.28,.67,st.y));
      opacity=.78;
    }
    float sparkle=.54*shine+edge*.135;
    color=color*light+vec3(.86,.978,1.)*sparkle;
    // Background already carries the site's underwater haze. Reduce contrast
    // to reveal it through the animal rather than layering another fog pass.
    vec3 absorption=exp(-vec3(.029,.009,.004)*max(-world.y-2.,0.)-vec3(.044,.008,.003)*dist);
    float haze=density*dist;
    float transmission=exp(-.72*haze-.59*haze*haze);
    gl_FragColor=vec4(color*absorption,min(.965,opacity+sparkle)*transmission);
  }
`;
}

const { sin, cos } = Math;
export function turtle(loft, pair, { serrated, crown, width, taper, beak }) {
  // The green turtle has a broader oval shell and smooth trailing rim.
  const shell = [];
  for (let i = 0; i <= 58; i++) {
    const a = (Math.PI * i) / 58;
    const w = sin(a),
      x = -0.084 - 0.382 * cos(a);
    const edge = serrated && x < -0.11 ? 0.013 * (i % 3) : 0;
    shell.push([
      x,
      0.023 + crown * w,
      -0.003 - 0.088 * w,
      0.014 + width * (1 + taper * x) * w + edge,
    ]);
  }
  loft(0, "x", shell);
  // Neck, head and the recurved tip of the beak.
  loft(1, "x", [
    [0.164, 0.041, -0.074, 0.082],
    [0.24, 0.032, -0.073, 0.067],
    [0.298, 0.032, -0.061, 0.058],
    [0.333, 0.062, -0.057, 0.067],
    [0.369, 0.078, -0.06, 0.077],
    [0.405, 0.076, -0.059, 0.074],
    [0.439, 0.059, -0.052, 0.059],
    ...beak,
  ]);
  // Broad tapered foreflippers and short steering flippers.
  pair(2, [
    [0.104, 0.266, 0.064, 0.058, -0.027],
    [0.182, 0.263, 0.08, 0.043, -0.038],
    [0.257, 0.244, 0.106, 0.034, -0.053],
    [0.32, 0.21, 0.07, 0.027, -0.066],
    [0.383, 0.163, 0.013, 0.022, -0.078],
    [0.444, 0.099, -0.048, 0.018, -0.091],
    [0.504, 0.011, -0.098, 0.014, -0.103],
    [0.555, -0.07, -0.145, 0.011, -0.114],
    [0.582, -0.138, -0.172, 0.005, -0.123],
    [0.586, -0.168, -0.171, 0.001, -0.126],
  ]);
  pair(3, [
    [0.069, -0.234, -0.411, 0.034, -0.03],
    [0.124, -0.279, -0.47, 0.029, -0.046],
    [0.161, -0.323, -0.49, 0.02, -0.059],
    [0.197, -0.397, -0.475, 0.014, -0.066],
    [0.212, -0.432, -0.441, 0.003, -0.069],
  ]);
  loft(3, "x", [
    [-0.5, -0.057, -0.059, 0.003],
    [-0.42, -0.023, -0.064, 0.033],
    [-0.35, -0.019, -0.078, 0.042],
  ]);
}

export const turtleStroke = `
  if(limb>1.5){
    float reach=smoothstep(.133,.593,abs(position.z));
    float phase=stroke-1.12*reach;
    float angle=limb>2.5?.158*cos(stroke):(.77-.44*feeding)*sin(phase)+.13;
    angle*=sign(position.z);
    mat2 roll=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
    vec2 joint=vec2(-.033,.127*sign(position.z));
    body.yz=joint+roll*(body.yz-joint);
    objectNormal.yz=roll*objectNormal.yz;
    if(limb<2.5){
      body.x+=reach*(.094*cos(phase)-.042);
      body.y+=.071*reach*cos(phase)*(position.x+.082);
    }
  }else if(limb>.5){
    float tilt=-.32*feeding+.054*sin(stroke);
    mat2 nod=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
    body.xy=vec2(.218,0.)+nod*(body.xy-vec2(.218,0.));
    objectNormal.xy=nod*objectNormal.xy;
  }
`;

export function turtlePaint({ profile, plates, bill }) {
  return `
  vec3 paint;
  if(part<.5){
    // Five vertebral plates, four lateral pairs, then a narrow row of
    // marginal plates. Radial streaks of amber fan out over each plate.
    float u=clamp((x+.466)/.764,.001,.999);
    float v=z/(.014+${profile}*sqrt(4.*u*(1.-u)));
    if(y>.005){
      float row=abs(fract(5.*u)-.5);
      float boundary=.431-.302*row;
      float col=v<boundary?5.:v<.798?4.:11.;
      float w=v<boundary?v/max(boundary,.001):v<.798?(v-boundary)/(.798-boundary):(v-.798)/.202;
      vec2 plate=vec2(u*col+.059*sin(w*3.14),w);
      float seam=min(abs(fract(plate.x)-.5),.5);
      seam=min(.5-seam,v<boundary?1.-w:min(w,1.-w));
      vec2 radial=vec2(fract(plate.x)-.29,w-.23);
      float streak=grain(vec2(19.*atan(radial.y,radial.x),length(radial)*4.));
      float amber=grain(p.xz*20.)+.57*streak+.22*grain(p.xz*140.);
      paint=mix(${plates},smoothstep(-.29,.53,amber));
      paint=mix(paint,vec3(.952,.781,.376),.44*(1.-smoothstep(.005,.063,seam)));
      paint*=.53+.47*smoothstep(.002,.029,seam);
    }else{
      paint=vec3(.876,.769,.485)+.131*grain(p.xz*36.);
      paint*=1.-.34*mark(.002,min(z,abs(fract(u*6.+.164*sin(15.*z))-.5)*.12));
    }
  }else{
    // Pale skin shows through the gaps between dark, irregular scales.
    vec2 uv=part<1.5?vec2(x*38.,atan(y+.007,max(.0001,z))*2.71):vec2(x,z)*31.;
    vec2 cell=floor(uv), frac=fract(uv);
    float nearest=3.,second=3.,tone=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 n=vec2(float(i),float(j));
      float h=hashCell(n+cell);
      float dist=length(n+.219+.56*vec2(h,hashCell(n+cell+.41))-frac);
      if(dist<nearest){second=nearest;nearest=dist;tone=h;}
      else second=min(second,dist);
    }
    float plates=smoothstep(.032,.102,second-nearest);
    paint=mix(vec3(.927,.824,.598),vec3(.153,.096,.048)+tone*.188,plates);
    paint+=.104*grain(uv*9.);
    if(part<1.5){
      paint=mix(vec3(.845,.726,.49),paint,smoothstep(-.038,-.013,y));
      if(x>.428){
        float beak=y+.007+${bill};
        paint=mix(paint,vec3(.78,.603,.29),smoothstep(.431,.471,x));
        paint*=1.-.857*mark(.0023,abs(beak)+max(0.,.456-x)*.16);
        paint*=1.-.91*mark(.0035,length(vec2(x-.474,z-.017)));
      }
      if(z>.041)paint=iris(paint,(p.xy-vec2(.429,.024))/.0144);
    }
  }
`;
}

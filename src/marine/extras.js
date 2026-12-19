import { swimLane } from "./fish/paths.js";
import * as THREE from "three";

const TAU = 2 * Math.PI;
const { min, max, sin, cos, hypot } = Math;

// The nose points along +X. Stations describe a tapered cross-section
// along a body or a fin. The part number drives the skin and articulation.
function anatomy(build) {
  const xyz = [],
    parts = [],
    triangles = [];
  function loft(part, axis, sections) {
    const n = part === 0 ? 44 : part >= 4 ? 8 : 20;
    const start = parts.length;
    for (let i = 0; i < sections.length; i++) {
      const [u, high, low, width, offset = 0] = sections[i];
      for (let j = 0; j < n; j++) {
        const angle = (TAU * j) / n;
        let p = (high + low + (high - low) * cos(angle)) * 0.5;
        if (build === ribbontail && part === 0)
          p *= 0.23 + 0.77 * cos(angle) ** 4;
        const q = offset + width * sin(angle);
        if (axis === "x") xyz.push(u, p, q);
        if (axis === "y") xyz.push(p, u, -q);
        if (axis === "z") xyz.push(p, q, u);
        const a = parts.length,
          b = start + n * i + ((j + 1) % n);
        if (i) triangles.push(a - n, b - n, a, a, b - n, b);
        parts.push(part);
      }
    }
    const end = parts.length - n;
    for (let i = 1; i < n - 1; i++)
      triangles.push(
        start,
        start + i + 1,
        start + i,
        end,
        end + i,
        end + i + 1,
      );
  }
  function pair(part, sections) {
    loft(part, "z", sections);
    loft(
      part,
      "z",
      sections.map(([z, ...profile]) => [-z, ...profile]).reverse(),
    );
  }
  build(loft, pair);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(xyz, 3));
  g.setAttribute("limb", new THREE.Float32BufferAttribute(parts, 1));
  g.setIndex(triangles);
  g.computeVertexNormals();
  return g;
}

function blacktip(loft, pair) {
  loft(0, "x", [
    [-0.327, 0.013, -0.012, 0.005],
    [-0.303, 0.015, -0.016, 0.013],
    [-0.25, 0.017, -0.017, 0.014],
    [-0.17, 0.026, -0.023, 0.017],
    [-0.095, 0.037, -0.032, 0.025],
    [-0.01, 0.05, -0.044, 0.033],
    [0.057, 0.059, -0.056, 0.044],
    [0.129, 0.07, -0.065, 0.055],
    [0.22, 0.073, -0.069, 0.065],
    [0.28, 0.069, -0.062, 0.069],
    [0.33, 0.059, -0.05, 0.064],
    [0.38, 0.044, -0.037, 0.054],
    [0.427, 0.026, -0.027, 0.045],
    [0.473, 0.009, -0.018, 0.031],
    [0.5, -0.004, -0.011, 0.01],
  ]);
  // Tall leading dorsal, much smaller second dorsal and opposing anal fin.
  loft(1, "y", [
    [0.042, 0.222, 0.038, 0.013],
    [0.067, 0.201, 0.057, 0.013],
    [0.086, 0.182, 0.094, 0.01],
    [0.122, 0.151, 0.106, 0.008],
    [0.151, 0.122, 0.101, 0.003],
    [0.156, 0.112, 0.105, 0.001],
  ]);
  loft(1, "y", [
    [0.015, -0.139, -0.208, 0.006],
    [0.03, -0.154, -0.193, 0.005],
    [0.047, -0.179, -0.184, 0.001],
  ]);
  loft(1, "y", [
    [-0.046, -0.18, -0.182, 0.001],
    [-0.027, -0.147, -0.195, 0.004],
    [-0.013, -0.129, -0.207, 0.006],
  ]);
  // Long upper lobe with a notch near its tip.
  loft(2, "y", [
    [-0.087, -0.378, -0.381, 0.001],
    [-0.072, -0.356, -0.374, 0.002],
    [-0.041, -0.323, -0.363, 0.006],
    [-0.018, -0.295, -0.361, 0.008],
    [0.007, -0.276, -0.373, 0.01],
    [0.03, -0.309, -0.408, 0.008],
    [0.044, -0.341, -0.437, 0.007],
    [0.055, -0.365, -0.432, 0.006],
    [0.067, -0.393, -0.471, 0.005],
    [0.091, -0.448, -0.49, 0.003],
    [0.105, -0.492, -0.5, 0.0006],
  ]);
  pair(3, [
    [0.029, 0.288, 0.143, 0.012, -0.041],
    [0.065, 0.252, 0.164, 0.011, -0.05],
    [0.098, 0.208, 0.146, 0.009, -0.06],
    [0.142, 0.144, 0.104, 0.006, -0.072],
    [0.181, 0.082, 0.064, 0.003, -0.086],
    [0.19, 0.061, 0.058, 0.0004, -0.089],
  ]);
  pair(3, [
    [0.009, 0.043, -0.062, 0.011, -0.039],
    [0.038, 0.014, -0.055, 0.008, -0.05],
    [0.062, -0.042, -0.051, 0.001, -0.058],
  ]);
}

// Taeniura lymma. The flattened pectoral disc merges with the head.
// A 68 cm animal here has a 29 cm disc. The tail carries two blue
// stripes, two slender spines and a deeper fold underneath the tip.
function ribbontail(loft, pair) {
  const disc = [];
  for (let i = 0; i <= 48; i++) {
    const a = (Math.PI * i) / 48;
    const x = 0.017 - 0.241 * cos(a);
    const w = sin(a);
    const thickness = 0.044 * w * (0.95 + 0.44 * x);
    disc.push([x, thickness, -0.42 * thickness, 0.213 * w * (1 + 0.16 * x)]);
  }
  loft(0, "x", disc);
  pair(1, [
    [0.005, -0.132, -0.245, 0.013, -0.003],
    [0.033, -0.14, -0.259, 0.014, -0.006],
    [0.061, -0.156, -0.258, 0.01, -0.007],
    [0.079, -0.188, -0.241, 0.006, -0.008],
    [0.086, -0.211, -0.224, 0.002, -0.009],
  ]);
  for (const side of [-1, 1]) {
    const z = 0.044 * side;
    loft(2, "x", [
      [0.081, 0.031, 0.012, 0.009, z],
      [0.102, 0.047, 0.02, 0.019, z],
      [0.124, 0.058, 0.026, 0.021, z],
      [0.133, 0.06, 0.027, 0.019, z],
      [0.144, 0.055, 0.025, 0.017, z],
      [0.158, 0.042, 0.021, 0.013, z],
      [0.176, 0.028, 0.018, 0.006, z],
    ]);
  }
  loft(3, "x", [
    [-0.742, 0.009, 0.007, 0.001],
    [-0.688, 0.014, 0.006, 0.004],
    [-0.581, 0.016, 0.005, 0.005],
    [-0.512, 0.015, 0.002, 0.007],
    [-0.394, 0.014, -0.004, 0.009],
    [-0.295, 0.014, -0.009, 0.014],
    [-0.223, 0.019, -0.012, 0.021],
    [-0.143, 0.024, -0.011, 0.031],
  ]);
  loft(4, "x", [
    [-0.742, 0.009, 0.006, 0.0006],
    [-0.696, 0.009, -0.007, 0.0014],
    [-0.615, 0.01, -0.017, 0.002],
    [-0.565, 0.008, -0.013, 0.002],
    [-0.52, 0.008, -0.004, 0.002],
    [-0.482, 0.008, 0.003, 0.001],
  ]);
  for (const [start, z] of [
    [-0.495, -0.002],
    [-0.458, 0.002],
  ]) {
    loft(5, "x", [
      [start - 0.072, 0.022, 0.021, 0.0005, z],
      [start - 0.028, 0.018, 0.013, 0.002, z],
      [start, 0.015, 0.01, 0.002, z],
    ]);
  }
}

const rayStroke = `
  if(limb<1.5){
    float distanceFromSpine=abs(position.z);
    float rim=smoothstep(.045,.216,distanceFromSpine);
    float phase=stroke+position.x*13.-distanceFromSpine*8.;
    float amplitude=.006+.039*feeding;
    body.y+=rim*amplitude*sin(phase);
    body.y+=.0026*cos(stroke*.48)*smoothstep(.07,.19,position.x);
    objectNormal.x-=13.*rim*amplitude*cos(phase)*objectNormal.y;
    objectNormal.z-=sign(position.z)*amplitude*(8.*sin(phase)-rim*8.*cos(phase))*objectNormal.y;
  } else if(limb>2.5){
    float trail=smoothstep(.184,.764,-position.x);
    body.z+=trail*(.087+.044*sin(stroke*.31+position.x*5.));
    body.y+=trail*(.009+.005*sin(stroke*.51+position.x*4.));
  }
`;

const rayPaint = `
  vec3 blue=vec3(.074,.49,1.);
  vec3 skin=mix(vec3(.459,.391,.189),vec3(.799,.692,.386),.52+.38*grain(p.xz*37.));
  vec3 paint=skin;
  if(part<1.5){
    float rim=length(vec2((x-.017)/.241,z/.213));
    vec2 cell=p.xz*22.;
    cell.x+=floor(cell.y)*.49;
    vec2 id=floor(cell);
    vec2 delta=(vec2(hashCell(id+.4),hashCell(id.yx+2.3))-.5)*.59;
    float d=length(fract(cell)-.5-delta);
    float spotSize=(.053+.26*hashCell(id+.218))*(1.-.48*smoothstep(.55,1.,rim));
    float mask=smoothstep(.024,.049,length(vec2(x-.131,z-.044)));
    paint=mix(paint,vec3(.113,.222,.356),mark(spotSize+.039,d)*mask);
    paint=mix(paint,blue+.16*mark(spotSize*.72,d),mark(spotSize,d)*mask);
    paint=mix(paint,vec3(.845,.775,.509),smoothstep(.961,1.,rim));
    float underside=1.-smoothstep(-.009,.001,y);
    if(part<.5)paint=mix(paint,vec3(.903,.878,.787),underside);
    if(y<-.011 && z<.068){
      float slit=fract((x+.47*z*z)*58.)-.5;
      if(x>.021 && x<.105 && z>.027)paint*=1.-.55*mark(.078,abs(slit));
      paint*=1.-.62*mark(.002,abs(x-.135+z*z*2.)+.85*max(0.,z-.024));
    }
  }else if(part<2.5){
    float spiracle=length(vec2((x-.102)/.011,(z-.046)/.009));
    vec2 q=vec2((x-.133)/.015,(z-.05-.37*(y-.058))/.011);
    float r=length(q);
    paint=mix(skin,vec3(.142,.121,.071),mark(.96,spiracle));
    paint=mix(paint,vec3(.249,.179,.096),mark(1.17,r));
    paint=mix(paint,vec3(1.,.789,.202),mark(1.,r));
    paint=mix(paint,vec3(.045,.04,.033),mark(.7,length(vec2(q.x,2.*q.y+.42*q.x*q.x))));
    paint=mix(paint,vec3(.974),mark(.13,length(q-vec2(.32,.13))));
  }else if(part<3.5){
    float stripe=smoothstep(.002,.008,z)*smoothstep(.001,.006,y);
    paint=mix(skin,blue,stripe*smoothstep(-.56,-.47,x));
    if(x<-.559)paint=skin*.65;
  }else paint=part<4.5?vec3(.583,.501,.35):vec3(.344,.284,.153);
  paint+=.069*grain(p.xz*421.);
`;

function sandPocket(floor, baseX, baseZ) {
  return (pose, time, eye, gesture, i) => {
    // Rest in the sandy saddle between the two southeast outcrops, with
    // periodic short glides and stronger fin ripples as the diver nears.
    const glide = max(0, sin(time * 0.385)) ** 3;
    const x = baseX + 0.104 * glide,
      z = baseZ + 0.02 * sin(time * 0.44);
    const y = floor(x, z);
    const alert =
      1 -
      THREE.MathUtils.smoothstep(
        hypot(eye.x - x, eye.y - y, eye.z - z),
        0.3,
        0.91,
      );
    const angle = -0.19 + 0.12 * sin(time * 0.38);
    const slope = (floor(x + 0.17, z) - floor(x - 0.17, z)) / 0.34;
    const tilt = (floor(x, z + 0.16) - floor(x, z - 0.16)) / 0.32;
    pose.position.set(x, y + 0.019 + 0.076 * glide + 0.023 * alert, z);
    pose.rotation.set(-tilt, angle, slope + 0.09 * glide, "YZX");
    pose.scale.setScalar(0.68);
    gesture.setXY(
      i,
      5.24 * time + 0.14 * sin(time * 0.87),
      max(glide, 0.49 * alert),
    );
  };
}

function greenTurtle(loft, pair) {
  hawksbill(loft, pair, true);
}

function hawksbill(loft, pair, green = false) {
  // The green turtle has a broader oval shell and smooth trailing rim.
  const shell = [];
  for (let i = 0; i <= 58; i++) {
    const a = (Math.PI * i) / 58;
    const w = sin(a),
      x = -0.084 - 0.382 * cos(a);
    const edge = !green && x < -0.11 ? 0.013 * (i % 3) : 0;
    shell.push([
      x,
      0.023 + (green ? 0.146 : 0.17) * w,
      -0.003 - 0.088 * w,
      0.014 +
        (green ? 0.293 * (1 + 0.25 * x) : 0.27 * (1 + 0.46 * x)) * w +
        edge,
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
    ...(green
      ? [
          [0.462, 0.043, -0.05, 0.056],
          [0.484, 0.021, -0.039, 0.036],
          [0.492, 0.008, -0.025, 0.011],
        ]
      : [
          [0.462, 0.034, -0.043, 0.044],
          [0.482, 0.009, -0.037, 0.029],
          [0.497, -0.017, -0.05, 0.012],
          [0.5, -0.04, -0.049, 0.004],
        ]),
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

const sharkStroke = `
  float s=clamp(.5-position.x,0.,1.);
  float phase=stroke+position.x*6.13;
  float bend=.128*s*s*sin(phase);
  body.z+=bend;
  body.x+=1.51*bend*bend;
  objectNormal.x-=.128*s*(6.13*s*cos(phase)-2.*sin(phase))*objectNormal.z;
`;
const turtleStroke = `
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

const functions = `
  varying vec3 coordinates;
  varying float part;
  float hashCell(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float grain(vec2 v){
    vec2 q=floor(v);
    vec2 f=smoothstep(vec2(0.),vec2(1.),fract(v));
    return mix(mix(hashCell(q),hashCell(q+vec2(1.,0.)),f.x),
               mix(hashCell(q+vec2(0.,1.)),hashCell(q+1.),f.x),f.y)-.5;
  }
  float mark(float r,float d){
    float edge=max(.0001,.62*fwidth(d));
    return 1.-smoothstep(r-edge,r+edge,d);
  }
  vec3 iris(vec3 paint,vec2 q){
    float d=length(q);
    paint=mix(paint,vec3(.12,.08,.047),mark(1.27,d));
    paint=mix(paint,vec3(.77,.61,.33),mark(1.,d));
    paint=mix(paint,vec3(.03,.026,.023),mark(.81,d));
    return mix(paint,vec3(1.),mark(.164,length(q-vec2(.21,.38))));
  }
`;
const sharkPaint = `
  float edge=y+.018-.012*sin(19.*x);
  vec3 paint=mix(vec3(.931,.924,.86),vec3(.462,.462,.398),smoothstep(-.009,.008,edge));
  paint+=.071*grain(p.xy*138.);
  if(part<.5){
    float stripe=1.-smoothstep(.003,.013,abs(y+.013-.031*x));
    paint*=1.-stripe*.29*smoothstep(-.131,.049,x)*(1.-smoothstep(.118,.208,x));
    float g=(x-.264+.087*y+2.71*y*y)/.0124;
    if(g>-.5 && g<4.5)paint*=1.-.72*mark(.112,abs(fract(g+.5)-.5))*(1.-smoothstep(.013,.031,abs(y+.001)));
    if(x>.38){
      paint=iris(paint,(p.xy-vec2(.404,.006))/.0081);
      paint*=1.-.82*mark(.0016,abs(y+.016+.39*(x-.388))+.42*max(0.,.39-x));
      paint*=1.-.91*mark(.0027,length(vec2(x-.462,z-.031)));
    }
  }else{
    paint=vec3(.435,.432,.396)+.072*grain((p.xy+p.z)*89.);
    float tip=part<1.5?(x>0.?y-.123:abs(y)-.039):(part<2.5?max(-y-.058,y-.097):z-.166);
    paint=mix(paint,vec3(.896,.858,.789),1.-smoothstep(.003,.014,abs(tip)));
    paint=mix(paint,vec3(.051,.06,.062),smoothstep(-.001,.003,tip));
  }
`;
function turtlePaint(green) {
  return `
  vec3 paint;
  if(part<.5){
    // Five vertebral plates, four lateral pairs, then a narrow row of
    // marginal plates. Radial streaks of amber fan out over each plate.
    float u=clamp((x+.466)/.764,.001,.999);
    float v=z/(.014+${green ? ".293*(1.+.25*x)" : ".27*(1.+.46*x)"}*sqrt(4.*u*(1.-u)));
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
      paint=mix(${green ? "vec3(.103,.105,.063),vec3(.463,.425,.225)" : "vec3(.176,.095,.041),vec3(.903,.614,.175)"},smoothstep(-.29,.53,amber));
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
        float beak=y+.007+${green ? ".094*(x-.434)" : ".195*(x-.434)+3.8*(x-.434)*(x-.434)"};
        paint=mix(paint,vec3(.78,.603,.29),smoothstep(.431,.471,x));
        paint*=1.-.857*mark(.0023,abs(beak)+max(0.,.456-x)*.16);
        paint*=1.-.91*mark(.0035,length(vec2(x-.474,z-.017)));
      }
      if(z>.041)paint=iris(paint,(p.xy-vec2(.429,.024))/.0144);
    }
  }
`;
}

function lionfish(loft, pair) {
  loft(0, "x", [
    [-0.304, 0.042, -0.045, 0.021],
    [-0.248, 0.066, -0.078, 0.046],
    [-0.144, 0.114, -0.106, 0.081],
    [-0.01, 0.172, -0.134, 0.119],
    [0.112, 0.201, -0.164, 0.148],
    [0.21, 0.196, -0.152, 0.15],
    [0.303, 0.169, -0.121, 0.141],
    [0.385, 0.087, -0.118, 0.104],
    [0.469, 0.042, -0.089, 0.061],
    [0.5, 0.035, -0.034, 0.046],
  ]);
  loft(1, "x", [
    [-0.5, 0.079, -0.096, 0.002],
    [-0.466, 0.122, -0.134, 0.006],
    [-0.417, 0.137, -0.143, 0.008],
    [-0.28, 0.062, -0.068, 0.018],
  ]);
  // Independent dorsal spines, then the paired fans of tapering rays.
  for (let i = 0; i < 13; i++) {
    const t = i / 12;
    const x = 0.281 - 0.47 * t,
      tip = x + 0.128 - 0.291 * t;
    const h = 0.27 + 0.229 * sin(0.41 + 3.24 * t);
    loft(4, "y", [
      [0.066, x + 0.028, x - 0.031, 0.009],
      [0.174, x + 0.024, x - 0.026, 0.008],
      [h * 0.81, tip + 0.013, tip - 0.016, 0.005],
      [h, tip + 0.001, tip - 0.001, 0.001],
    ]);
  }
  for (let j = 0; j < 15; j++) {
    const a = j * 0.152 - 0.69;
    const x = 0.161 - 0.492 * cos(a),
      y = -0.064 - 0.301 * sin(a);
    const z = 0.334 + 0.204 * sin(0.41 + j * 0.129);
    pair(5, [
      [0.081, 0.232, 0.136, 0.023, -0.051],
      [0.211, 0.115 + x * 0.36, 0.018 + x * 0.36, 0.029, -0.035 + y * 0.29],
      [0.77 * z, x * 0.72 + 0.026, x * 0.72 - 0.026, 0.027, y * 0.82],
      [z, x + 0.008, x - 0.008, 0.006, y],
    ]);
  }
  for (let j = 0; j < 7; j++) {
    const x = 0.138 - j * 0.054;
    loft(4, "y", [
      [-0.259 + j * 0.011, x - 0.094, x - 0.108, 0.002],
      [-0.143, x + 0.019, x - 0.052, 0.008],
      [-0.058, x + 0.018, x - 0.022, 0.009],
    ]);
  }
  for (const side of [-1, 1]) {
    loft(4, "y", [
      [0.084, 0.367, 0.285, 0.018, 0.099 * side],
      [0.208, 0.341, 0.31, 0.011, 0.123 * side],
      [0.281, 0.376, 0.371, 0.005, 0.137 * side],
    ]);
  }
}

function moray(loft, pair) {
  // The posterior part stays inside the crevice. Two separate jaws let
  // the eel ventilate continuously while remaining at the den entrance.
  loft(0, "x", [
    [-0.5, 0.018, -0.029, 0.024],
    [-0.37, 0.043, -0.049, 0.044],
    [-0.23, 0.057, -0.058, 0.052],
    [-0.07, 0.066, -0.064, 0.056],
    [0.03, 0.067, -0.06, 0.054],
    [0.147, 0.078, -0.049, 0.051],
    [0.273, 0.094, -0.033, 0.048],
    [0.345, 0.099, -0.004, 0.044],
    [0.394, 0.083, 0.022, 0.038],
    [0.46, 0.069, 0.029, 0.031],
    [0.496, 0.058, 0.033, 0.016],
    [0.5, 0.05, 0.037, 0.006],
  ]);
  loft(1, "x", [
    [0.29, 0.052, -0.029, 0.033],
    [0.357, 0.035, -0.003, 0.039],
    [0.422, 0.031, 0.004, 0.032],
    [0.476, 0.034, 0.015, 0.021],
    [0.49, 0.034, 0.024, 0.011],
  ]);
  loft(2, "x", [
    [-0.44, 0.04, 0.033, 0.004],
    [-0.29, 0.071, 0.043, 0.009],
    [-0.14, 0.081, 0.052, 0.008],
    [0.014, 0.086, 0.047, 0.006],
    [0.13, 0.087, 0.066, 0.004],
    [0.197, 0.087, 0.076, 0.002],
  ]);
  pair(4, [
    [0.01, 0.49, 0.48, 0.005, 0.062],
    [0.019, 0.51, 0.505, 0.003, 0.064],
  ]);
  for (const side of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const x = 0.392 + 0.014 * i;
      const z = (0.028 - 0.00094 * i) * side;
      loft(6, "y", [
        [0.021, x - 0.002, x - 0.003, 0.0004, z],
        [0.038, x + 0.003, x - 0.003, 0.002, z],
      ]);
    }
}

const lionStroke = `
  if(limb>4.5){
    float a=.28*sin(stroke+position.y*4.)*sign(position.z);
    mat2 fan=mat2(cos(a),sin(a),-sin(a),cos(a));
    vec2 joint=vec2(.18,.111*sign(position.z));
    body.xz=joint+fan*(body.xz-joint);
    objectNormal.xz=fan*objectNormal.xz;
  } else {
    body.z+=.095*pow(.51-position.x,2.)*sin(stroke+position.x*3.);
  }
`;
const morayStroke = `
  if(abs(limb-1.)<.5){
    float a=-.18-.167*sin(stroke);
    mat2 jaw=mat2(cos(a),sin(a),-sin(a),cos(a));
    vec2 hinge=vec2(.342,.027);
    body.xy=hinge+jaw*(body.xy-hinge);
    objectNormal.xy=jaw*objectNormal.xy;
  }
  body.z+=.036*sin(stroke*.36)*smoothstep(.14,.511,position.x);
`;
const lionPaint = `
  float band=x-.18*y+.034*sin(12.*y-9.*x);
  if(part>4.5)band=z*.74-.19*x+.03*cos(22.*y);
  else if(part>3.5)band=.73*y+.08*sin(14.*x);
  float wave=abs(fract(band*11.8)-.5);
  float dark=1.-smoothstep(.245,.275,wave);
  vec3 paint=mix(vec3(1.,.916,.776),vec3(.656,.178,.082),dark);
  paint*=1.-.62*mark(.045,abs(wave-.391));
  paint+=.165*grain((p.xy+z)*38.);
  if(abs(part-1.)<.5)paint=vec3(.873,.732,.619)*(1.-.89*mark(.179,length(fract(p.xy*26.)-.5)));
  if(part<.5){
    if(x>.369)paint*=1.-.86*mark(.005,abs(y-.56*(x-.459)));
    paint=iris(paint,(p.xy-vec2(.317,.089))/.033);
  }
`;
const morayPaint = `
  vec2 st=vec2(x,y+z*.74);
  float patches=grain(st*29.)+.72*grain(st*78.);
  vec3 paint=mix(vec3(.206,.131,.071),vec3(.75,.601,.34),smoothstep(-.4,.24,patches));
  paint+=grain(st*215.)*.117;
  if(part>5.5)paint=vec3(.937,.872,.642);
  if(part<.5){
    if(x>.361 && y<.034)paint*=.39;
    paint=iris(paint,(p.xy-vec2(.431,.061))/.009);
    if(x>.23)paint*=1.-.86*mark(.0031,length(p.xy-vec2(.262,.033)));
  }
`;
const whiteEye = morayPaint.replace(
  "paint=iris(paint,(p.xy-vec2(.431,.061))/.009);",
  `
  float d=length(p.xy-vec2(.431,.061));
  paint=mix(paint,vec3(.983,.969,.88),mark(.012,d));
  paint*=1.-.92*mark(.005,d);
`,
);

function animal(scene, name, build, bend, paint, count) {
  const geometry = anatomy(build);
  const material = new THREE.MeshPhongMaterial({
    shininess: 32,
    specular: 0x393a35,
  });
  material.customProgramCacheKey = () => name;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      `
      varying vec3 coordinates;
      varying float part;
      attribute float limb;
      attribute vec2 gesture;
    ` +
      shader.vertexShader
        .replace(
          "#include <beginnormal_vertex>",
          `#include <beginnormal_vertex>
        vec3 body=position;
        float stroke=gesture.x;
        float feeding=gesture.y;
        ` + bend,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
        transformed=body; coordinates=position; part=limb;`,
        );
    shader.fragmentShader =
      functions +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      vec3 p=coordinates;
      float x=p.x, y=p.y, z=abs(p.z);
      ` +
          paint +
          `
      diffuseColor.rgb=paint*paint;`,
      );
  };
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  geometry.setAttribute(
    "gesture",
    new THREE.InstancedBufferAttribute(new Float32Array(count * 2), 2),
  );
  mesh.name = name;
  mesh.userData.megafauna =
    build === hawksbill ||
    build === greenTurtle ||
    build === blacktip ||
    build === ribbontail;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);
  return mesh;
}

function hullClearance(site, x, z) {
  const dx = x - site.boat[0],
    dz = z - site.boat[1];
  const h = site.boatHeading || 0;
  const margin = max(
    Math.abs(dx * cos(h) + dz * sin(h)) - 3.3,
    Math.abs(dz * cos(h) - dx * sin(h)) - 9.9,
  );
  return THREE.MathUtils.smoothstep(margin, 0, 3.3);
}

// Turtles search the slope, while reef sharks make longer open passes.
// Sample a range of approaches to the shallows and prefer those with
// continuous headroom and a visible first crossing.
function route(site, floor, turtle, ordinal) {
  // On the two wreck maps, stay off the steel. Search the water beside
  // Chang's bow or the Hin Pee Wee reef beyond Sattakut's forward gun.
  const reef =
    turtle && { 10: [14, 12.8, -39, 80], 11: [1, 7, -52, 0] }[site.index];
  const [sx, d, sz, heading = site.heading] = reef || site.spawn;
  const h = (heading * TAU) / 360;
  const size = turtle
    ? ordinal
      ? 1.083
      : 0.96
    : site.index === 17
      ? 0.82 - 0.14 * ordinal
      : 1.47 - 0.17 * ordinal;
  let best;
  for (let j = 0; j < (turtle && site.boat ? 66 : 24); j++) {
    const a = h + sin(j * 2.4) * (0.46 + 0.032 * j);
    const r = turtle ? 1.7 + 0.29 * (j % 4) : 4.3 + 0.68 * (j % 5);
    const dist = (turtle ? 4.1 : 5.4) + (j % 6) + ordinal * 1.7;
    const facing = a + cos(j * 1.93) * 0.93;
    const lane = swimLane(
      floor,
      sx + sin(a) * dist,
      sz - cos(a) * dist,
      facing,
      r,
      turtle ? d + 1.6 : min(d + 0.35, 6.95),
      size,
      0.19,
      turtle ? 0.83 : 1.1,
      turtle ? "forage" : "pass",
    );
    if (!lane) continue;
    let score =
      Math.abs(lane.sample(0).y + d + 0.61) +
      Math.abs(a - h) * 3 +
      (j % 6) * 0.09;
    for (let i = 0; i < 48; i++) {
      const { x, y, z } = lane.sample((TAU * i) / 48);
      score +=
        (turtle ? min(10, y - floor(x, z) - 0.83) : Math.abs(y + d)) / 48;
      if (turtle && site.boat) score += 5 * (1 - hullClearance(site, x, z));
    }
    if (!best || score < best.score) best = { score, lane };
  }
  if (!best) return;
  const { lane } = best;
  // Begin partway through a foraging dive. Stagger the first ascent
  // by site, then space subsequent visits roughly twenty minutes apart.
  const transit = 2.6 * (d + 1.6);
  const first = 18 + ((site.index * 47) % 103);
  const period = 1150 + ((site.index * 53) % 350);
  const breathing = 40 + (site.index % 12);
  return (pose, t, eye, gesture, i) => {
    const cycle = t * (turtle ? 0.31 : 0.93);
    let feeding = turtle ? (0.5 + 0.5 * cos(cycle)) ** 3 : 0;
    const phase =
      (turtle ? 0.32 * t - 0.76 * sin(cycle) : 0.79 * t - 1.91 - ordinal * 2) /
      lane.radius;
    const { x, y: level, z, heading: a, slope: rise } = lane.sample(phase);
    let y = level + (turtle ? 0.124 - 0.138 * feeding : 0);
    let pitch = Math.atan(rise);
    let ceiling = -0.44;
    if (turtle) {
      const elapsed = (t + period - first) % period;
      if (elapsed <= 2 * transit + breathing) {
        const remaining = 2 * transit + breathing - elapsed;
        const u = min(1, elapsed / transit, remaining / transit);
        const lift = u * u * (3 - 2 * u);
        const climb =
          ((elapsed < transit ? 1 : -1) * 6 * u * (1 - u)) / transit;
        // Raise the nostrils for each breath and glide just below the
        // surface in between. The flippers and body keep moving forward.
        const interval = THREE.MathUtils.clamp(
          (elapsed - transit) / breathing,
          0,
          1,
        );
        const dip = Math.sin(4 * Math.PI * interval) ** 2;
        const surface = -0.126 - 0.32 * dip + 0.01 * sin(2.3 * t);
        const speed = 0.32 - 0.76 * 0.31 * cos(cycle);
        pitch =
          (1 - lift) * pitch +
          (0.341 - 0.399 * dip) * lift +
          0.705 * Math.atan2(climb * (surface - y), speed);
        feeding *= 1 - lift;
        y += lift * (surface - y);
        ceiling = surface;
      }
      // A moving boat can interrupt the ascent. Give the hull clearance
      // and ease the turtle back down as it approaches the vessel.
      if (site.boat) {
        const clear = hullClearance(site, x, z);
        ceiling = Math.max(
          floor(x, z) + 0.58,
          -2.42 + (2.42 + ceiling) * clear,
        );
        pitch *= clear;
      }
    }
    const avoid =
      1 -
      THREE.MathUtils.smoothstep(
        hypot(eye.x - x, eye.y - y, eye.z - z),
        0.5,
        2.32,
      );
    pose.position.set(x, min(ceiling, y + 0.44 * avoid), z);
    pose.rotation.set(0.079 * sin(cycle), -a, pitch - 0.39 * feeding, "YZX");
    pose.scale.setScalar(size);
    gesture.setXY(
      i,
      t * (turtle ? 1.82 : 3.98 / size) - 0.55 * feeding,
      feeding,
    );
  };
}

// Pick ledges by sampling across the slope. Morays sit just inside a
// rock face and face downhill. Lionfish hover outside the crevice.
function ledge(site, floor, anchor, eel, ordinal) {
  const [ax, d, az] = anchor;
  const giant = site.sea === "Andaman Sea";
  let best;
  for (let k = 0; k < 196; k++) {
    const a = k * 2.4 + ordinal,
      r = 0.8 + Math.sqrt(k) * 0.73;
    const x = ax + r * cos(a),
      z = az + r * sin(a);
    if (site.index === 40 && x > -8 && x < 20 && Math.abs(z) < 38) continue;
    if (site.index === 3 && Math.abs(x) < 36 && Math.abs(z) < 31) continue;
    if (site.index === 7 && hypot(x + 16, z + 6) < 8) continue;
    if (site.index === 6 && (hypot(x + 21, z) < 8 || hypot(x - 16, z + 29) < 8))
      continue;
    const y = floor(x, z);
    if (y > -2 || y < -36 || (floor.rock && !floor.rock(x, z))) continue;
    const dx = floor(x - 0.32, z) - floor(x + 0.32, z);
    const dz = floor(x, z - 0.32) - floor(x, z + 0.32);
    const slope = hypot(dx, dz);
    if (eel && slope < 0.24) continue;
    const score = r + 0.57 * Math.abs(y + d) - min(1.2, slope) * 1.3;
    if (!best || score < best.score)
      best = { x, y, z, angle: Math.atan2(dz, dx), score };
  }
  if (!best) return;
  const { x, y, z, angle } = best;
  const size = eel ? (giant ? 1.7 : 0.78) : 0.337;
  return (pose, t, eye, gesture, i) => {
    const phase = t + ordinal * 15.1;
    const avoid =
      1 -
      THREE.MathUtils.smoothstep(
        hypot(eye.x - x, eye.y - y, eye.z - z),
        0.26,
        1.57,
      );
    const distance = eel
      ? size * (-0.096 + 0.024 * sin(phase * 0.67) - 0.18 * avoid)
      : 0.287 + 0.076 * sin(phase);
    pose.position.set(
      x + distance * cos(angle),
      y + (eel ? 0.025 : 0.773 + 0.071 * sin(phase * 1.7)),
      z + distance * sin(angle),
    );
    pose.rotation.set(
      0.037 * sin(phase),
      -angle +
        (eel ? 0.061 * sin(phase * 0.86) : 1.16 + 0.69 * cos(phase * 0.46)),
      eel
        ? 0.048 + 0.049 * cos(phase * 0.51)
        : -0.238 + 0.156 * sin(phase * 1.38),
      "YZX",
    );
    pose.scale.setScalar(size);
    gesture.setXY(i, phase * (eel ? 2.83 : 1.8), 0);
  };
}

export function createExtras(scene, site, floor) {
  const groups = [];
  const pose = new THREE.Object3D();
  function add(name, build, bend, paint, paths) {
    const motions = paths.filter(Boolean);
    if (!motions.length) return;
    const mesh = animal(scene, name, build, bend, paint, motions.length);
    groups.push({ mesh, motions });
  }

  const rayBed = {
    16: [42, 49.5],
    31: [40.5, 54.5],
    35: [24, 44.5],
    40: [8.8, -12.5],
  }[site.index];
  if (rayBed)
    add("Bluespotted ribbontail ray", ribbontail, rayStroke, rayPaint, [
      sandPocket(floor, ...rayBed),
    ]);
  if ([16, 17, 20, 21, 31, 38, 39].includes(site.index)) {
    const n = site.index === 17 ? 3 : site.index === 16 ? 1 : 2;
    add(
      "Blacktip reef shark",
      blacktip,
      sharkStroke,
      sharkPaint,
      Array.from({ length: n }, (_, i) => route(site, floor, false, i)),
    );
  }
  // One turtle per modeled encounter. Keep the two species distinct even
  // where both have been reported regionally. See docs/sattakut.md.
  const green = [35, 38, 39].includes(site.index);
  if (
    green ||
    [
      8, 10, 11, 13, 16, 17, 18, 20, 21, 24, 25, 27, 28, 29, 31, 33, 34, 36,
    ].includes(site.index)
  ) {
    add(
      green ? "Green sea turtle" : "Hawksbill turtle",
      green ? greenTurtle : hawksbill,
      turtleStroke,
      turtlePaint(green),
      [route(site, floor, true, Number(green))],
    );
  }

  const [sx, depth, sz] = site.spawn;
  const h = (site.heading * TAU) / 360;
  const near = [sx + 4.5 * sin(h), depth + 2, sz - 4.5 * cos(h)];
  const anchors = [near, ...site.points.map((point) => point.slice(1))];
  const andaman = site.sea === "Andaman Sea";
  const eels = anchors.map((p, i) => ledge(site, floor, p, true, i));
  add(
    andaman ? "Giant moray" : "White-eyed moray",
    moray,
    morayStroke,
    andaman ? morayPaint : whiteEye,
    eels,
  );
  // A solitary ambush predator is easy to miss. Keep one resident at
  // selected ledges, including the wreck-specific shelters below.
  const wreck = [9, 10, 11, 40].includes(site.index);
  const pocket = [
    0, 1, 4, 5, 6, 7, 8, 12, 14, 16, 18, 20, 23, 24, 27, 31, 34, 36, 38,
  ].includes(site.index);
  const lionSites =
    !wreck && pocket
      ? [anchors[site.index === 6 ? 5 : 1 + ((site.index * 37) % 5)]]
      : [];
  const lions = lionSites.map((p, i) => ledge(site, floor, p, false, i + 11));
  if ([9, 10, 11].includes(site.index)) {
    // Hold station outside the side plating, away from the propeller.
    const halfWidth = site.index === 9 ? 13.7 : site.index === 10 ? 8.7 : 4.9;
    for (const sign of [site.index === 10 ? 1 : -1])
      lions.push((body, t, eye, gesture, i) => {
        body.position.set(
          sign * halfWidth,
          -22 + 0.107 * cos(t),
          sign * 14 + 0.39 * sin(t * 0.55),
        );
        body.rotation.set(0.07 * sin(t), sign * 1.46, -0.24);
        body.scale.setScalar(0.369);
        gesture.setXY(i, t * 1.82, 0);
      });
  }
  if (site.index === 40)
    lions.push((body, t, eye, gesture, i) => {
      body.position.set(-5.3, -20.8 + 0.06 * sin(t), -14.8 + 0.14 * cos(t));
      body.rotation.set(0.07 * sin(t), -1.2, -0.19);
      body.scale.setScalar(0.32);
      gesture.setXY(i, t * 1.73, 0);
    });
  if (lions.length)
    add(
      andaman ? "Devil firefish" : "Red lionfish",
      lionfish,
      lionStroke,
      lionPaint,
      lions,
    );

  return function update(time, camera) {
    for (const { mesh, motions } of groups) {
      const gesture = mesh.geometry.attributes.gesture;
      for (let i = 0; i < motions.length; i++) {
        motions[i](pose, time, camera.position, gesture, i);
        pose.updateMatrix();
        mesh.setMatrixAt(i, pose.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      gesture.needsUpdate = true;
    }
  };
}

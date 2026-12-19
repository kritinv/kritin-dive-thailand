import * as THREE from "three";

const { hypot, sin, cos, max } = Math;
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

export const ribbontailRay = {
  name: "Bluespotted ribbontail ray",
  build: ribbontail,
  bend: rayStroke,
  paint: rayPaint,
  megafauna: true,
  profile(part, p, angle) {
    return part === 0 ? p * (0.23 + 0.77 * cos(angle) ** 4) : p;
  },
  motions(site, floor) {
    const rayBed = {
      16: [42, 49.5],
      31: [40.5, 54.5],
      35: [24, 44.5],
      40: [8.8, -12.5],
      43: [19.4, 19.7],
    }[site.index];

    return rayBed ? [sandPocket(floor, ...rayBed)] : [];
  },
};

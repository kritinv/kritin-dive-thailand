import { ledge } from "./routes.js";
const { cos, sin } = Math;
export function lionfish(loft, pair) {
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

export const lionStroke = `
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
export const lionPaint = `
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

export function pocket(site, floor, anchors, size) {
  const anchor = anchors[site.index === 6 ? 5 : 1 + ((site.index * 37) % 5)];
  return ledge(site, floor, anchor, { ordinal: 11, size });
}
export function hullPatrol(halfWidth, sign) {
  return (body, t, eye, gesture, i) => {
    body.position.set(
      sign * halfWidth,
      -22 + 0.107 * cos(t),
      sign * 14 + 0.39 * sin(t * 0.55),
    );
    body.rotation.set(0.07 * sin(t), sign * 1.46, -0.24);
    body.scale.setScalar(0.369);
    gesture.setXY(i, t * 1.82, 0);
  };
}

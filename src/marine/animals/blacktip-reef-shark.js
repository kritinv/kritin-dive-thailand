import { route } from "./shared/routes.js";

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

const sharkStroke = `
  float s=clamp(.5-position.x,0.,1.);
  float phase=stroke+position.x*6.13;
  float bend=.128*s*s*sin(phase);
  body.z+=bend;
  body.x+=1.51*bend*bend;
  objectNormal.x-=.128*s*(6.13*s*cos(phase)-2.*sin(phase))*objectNormal.z;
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

export const blacktipShark = {
  name: "Blacktip reef shark",
  build: blacktip,
  bend: sharkStroke,
  paint: sharkPaint,
  megafauna: true,
  motions(site, floor) {
    if (![16, 17, 20, 21, 31, 38, 39].includes(site.index)) return [];
    const n = site.index === 17 ? 3 : site.index === 16 ? 1 : 2;

    return Array.from({ length: n }, (_, ordinal) => {
      const size =
        site.index === 17 ? 0.82 - 0.14 * ordinal : 1.47 - 0.17 * ordinal;
      return route(site, floor, { ordinal, size });
    });
  },
};

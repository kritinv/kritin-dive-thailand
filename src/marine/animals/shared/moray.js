import { ledge } from "./routes.js";
export function moray(loft, pair) {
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

export const morayStroke = `
  if(abs(limb-1.)<.5){
    float a=-.18-.167*sin(stroke);
    mat2 jaw=mat2(cos(a),sin(a),-sin(a),cos(a));
    vec2 hinge=vec2(.342,.027);
    body.xy=hinge+jaw*(body.xy-hinge);
    objectNormal.xy=jaw*objectNormal.xy;
  }
  body.z+=.036*sin(stroke*.36)*smoothstep(.14,.511,position.x);
`;
export const morayPaint = (eye) => `
  vec2 st=vec2(x,y+z*.74);
  float patches=grain(st*29.)+.72*grain(st*78.);
  vec3 paint=mix(vec3(.206,.131,.071),vec3(.75,.601,.34),smoothstep(-.4,.24,patches));
  paint+=grain(st*215.)*.117;
  if(part>5.5)paint=vec3(.937,.872,.642);
  if(part<.5){
    if(x>.361 && y<.034)paint*=.39;
    ${eye}
    if(x>.23)paint*=1.-.86*mark(.0031,length(p.xy-vec2(.262,.033)));
  }
`;

export function crevices(site, floor, anchors, size) {
  return anchors.map((p, i) =>
    ledge(site, floor, p, { eel: true, ordinal: i, size }),
  );
}

import { Object3D, Color } from "three";
import { ledge } from "./routes.js";
export function moray(loft, pair) {
  // The posterior part stays inside the crevice. Two separate jaws let
  // the eel ventilate continuously while remaining at the den entrance.
  loft(0, "x", [
    [-0.5, 0.002, -0.002, 0.001],
    [-0.46, 0.017, -0.024, 0.012],
    [-0.405, 0.031, -0.038, 0.026],
    [-0.37, 0.043, -0.049, 0.044],
    [-0.301, 0.051, -0.053, 0.049],
    [-0.23, 0.057, -0.058, 0.052],
    [-0.151, 0.061, -0.063, 0.054],
    [-0.07, 0.066, -0.064, 0.056],
    [-0.016, 0.066, -0.063, 0.055],
    [0.03, 0.067, -0.06, 0.054],
    [0.087, 0.071, -0.055, 0.052],
    [0.147, 0.078, -0.049, 0.051],
    [0.207, 0.084, -0.044, 0.051],
    [0.273, 0.094, -0.033, 0.048],
    [0.317, 0.1, -0.017, 0.046],
    [0.345, 0.099, -0.004, 0.044],
    [0.394, 0.083, 0.022, 0.038],
    [0.427, 0.078, 0.025, 0.036],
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
    [-0.44, 0.032, 0.009, 0.003],
    [-0.37, 0.054, 0.015, 0.006],
    [-0.29, 0.066, 0.023, 0.008],
    [-0.21, 0.074, 0.021, 0.01],
    [-0.14, 0.081, 0.022, 0.009],
    [-0.07, 0.085, 0.026, 0.009],
    [0.014, 0.086, 0.026, 0.008],
    [0.08, 0.088, 0.029, 0.007],
    [0.13, 0.088, 0.037, 0.005],
    [0.19, 0.087, 0.045, 0.004],
    [0.215, 0.087, 0.052, 0.002],
  ]);
  pair(4, [
    [0.009, 0.488, 0.476, 0.005, 0.059],
    [0.014, 0.497, 0.491, 0.0026, 0.063],
    [0.016, 0.504, 0.497, 0.003, 0.066],
  ]);
  for (const side of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const x = 0.392 + 0.014 * i;
      const z = (0.028 - 0.00094 * i) * side;
      loft(6, "y", [
        [0.021 + 0.003 * Math.cos(i * 2.0), x - 0.002, x - 0.003, 0.0004, z],
        [0.038, x + 0.003, x - 0.003, 0.002, z],
      ]);
      loft(7, "y", [
        [0.021, x + 0.002, x - 0.004, 0.002, z * 0.81],
        [0.031, x + 0.002, x - 0.002, 0.0018, z * 0.81],
        [0.041 + 0.002 * Math.cos(i), x - 0.003, x - 0.004, 0.0004, z * 0.81],
      ]);
    }
}

export const morayStroke = `
  float breathe=.5+.5*sin(stroke);
  if(abs(limb-1.)<.5||limb>6.5){
    float a=-.032-.332*breathe;
    mat2 jaw=mat2(cos(a),sin(a),-sin(a),cos(a));
    vec2 hinge=vec2(.342,.027);
    body.xy=hinge+jaw*(body.xy-hinge);
    objectNormal.xy=jaw*objectNormal.xy;
  }
  // Flex the throat behind the lower jaw as the opercular opening pumps.
  float neck=exp(-pow(abs(position.x-.259)*13.,2.));
  body.z*=1.+.074*neck*breathe;
  body.y-=.0056*neck*breathe*(1.-smoothstep(-.014,.044,position.y));
  // A travelling bend starts at the rock lip. Preserve the head shape
  // by letting its sections turn together near the mouth.
  float xCurve=min(position.x,.346);
  float dist=max(0.,xCurve+feeding);
  float wave=stroke*.43+dist*10.9;
  float amp=.037*smoothstep(0.,.32,dist);
  float slope=amp*10.9*cos(wave)+.103*sin(wave)*smoothstep(0.,.13,dist)*(1.-smoothstep(.13,.32,dist));
  float tilt=atan(slope);
  mat2 turn=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
  body.xz=vec2(xCurve,amp*sin(wave))+turn*vec2(body.x-xCurve,body.z);
  objectNormal.xz=turn*objectNormal.xz;
`;
export const morayPaint = (eye, giant = false) => `
  vec2 st=vec2(x,y+z*.49);
  float patches=grain(st*25.)+.64*grain(st*56.);
  vec3 paint=${
    giant
      ? "mix(vec3(.231,.179,.113),vec3(.648,.511,.314),smoothstep(-.41,.31,patches))"
      : "mix(vec3(.295,.243,.202),vec3(.666,.519,.357),smoothstep(-.52,.61,patches))"
  };
  vec2 islands=st*vec2(20.,18.)+.44*patches;
  vec2 cell=floor(islands);
  islands=fract(islands)-.5+.21*vec2(grain(cell),grain(cell.yx));
  float edge=length(islands)+.067*grain(st*137.);
  paint*=1.-${giant ? ".72" : ".18"}*mark(.16+.24*grain(cell+7.),edge);
  paint*=1.-.65*mark(.114,length(fract(st*74.+patches*.36)-.5));
  paint+=grain(st*215.)*.08;
  paint=mix(paint,vec3(.80,.693,.50),.31*(1.-smoothstep(-.05,.014,y)));
  if(part>1.5&&part<2.5)paint*=.71+.16*cos(x*613.);
  if(part<1.5 && x>.377 && abs(y-.031)<.005)paint*=.37;
  if(part>3.5&&part<4.5)paint*=.59;
  if(part>5.5)paint=vec3(.829,.775,.589);
  if(part<.5){
    if(x>.361 && y<.034)paint*=.39;
    ${eye}
    ${giant ? "paint*=1.-.83*mark(.031+.014*patches,length(p.xy-vec2(.258,.02)));" : ""}
    paint*=1.-.87*mark(.0043,length((p.xy-vec2(.263,.015))*vec2(1.,.45)));
  }
`;

export function crevices(site, floor, anchors, size, reef) {
  const dens = [];
  const motions = anchors.map((p, i) =>
    ledge(site, floor, p, {
      eel: true,
      ordinal: i,
      reef,
      dens,
      size: size * (0.965 + 0.144 * Math.cos(i * 2.4 + site.index * 0.77)),
    }),
  );
  if (floor.addShelterStones) floor.addShelterStones(denStones(dens));
  return motions;
}

// Uneven blocks frame the moving eel. Keep the opening clear across
// the full sweep of each neck and vary the seam and overhang per den.
function denStones(dens) {
  const stones = [],
    obj = new Object3D();
  for (const { x, y, z, angle, size } of dens) {
    const c = Math.cos(angle),
      s = Math.sin(angle),
      tilt = 0.12 * Math.sin(x + z);
    function slab(out, up, side, w, h, d, roll, tint) {
      obj.position.set(
        x + size * (c * out - s * side),
        y + size * up,
        z + size * (s * out + c * side),
      );
      obj.rotation.set(roll, -angle, -0.14 + 0.18 * roll, "YXZ");
      obj.scale.set(w, h, d).multiplyScalar(size);
      obj.updateMatrix();
      const radius = 1.32 * Math.max(w, h, d) * size;
      stones.push({
        matrix: obj.matrix.clone(),
        position: obj.position.clone(),
        radius,
        close: 2.5 + 7 * radius,
        level: 0,
        color: new Color(tint),
      });
    }
    slab(-0.096, 0.035, 0.268, 0.258, 0.246, 0.142, 0.28 + tilt, 0x66584a);
    slab(-0.133, 0.021, -0.297, 0.327, 0.229, 0.179, -0.12 + tilt, 0x4b4541);
    slab(-0.156, 0.319, 0.038, 0.285, 0.137, 0.394, tilt, 0x68564b);
    slab(0.037, -0.172, 0.003, 0.246, 0.134, 0.314, 0.033 - tilt, 0x514636);
    slab(0.117, -0.138, 0.294, 0.138, 0.117, 0.184, 0.43 - tilt, 0x8b7162);
  }
  return stones;
}

import { Object3D, Color } from "three";
import { ledge } from "./routes.js";
export function moray(loft, pair, giant = false) {
  // The rows also locate the gumline. Keep both jaws in their rest pose
  // here so the shader can articulate the teeth and jaw as a unit.
  const upper = [
    [-0.5, 0.002, -0.002, 0.001],
    [-0.472, 0.014, -0.017, 0.007],
    [-0.443, 0.022, -0.029, 0.015],
    [-0.405, 0.031, -0.038, 0.026],
    [-0.37, 0.043, -0.049, 0.038],
    [-0.301, 0.051, -0.053, 0.045],
    [-0.23, 0.057, -0.058, 0.051],
    [-0.151, 0.061, -0.063, 0.054],
    [-0.07, 0.066, -0.064, 0.056],
    [-0.016, 0.066, -0.063, 0.055],
    [0.03, 0.067, -0.06, 0.054],
    [0.087, 0.071, -0.055, 0.052],
    [0.147, 0.078, -0.049, 0.051],
    [0.207, 0.084, -0.044, 0.051],
    [0.241, 0.088, -0.039, 0.05],
    [0.267, 0.093, -0.036, 0.048],
    [0.291, 0.097, -0.027, 0.048],
    [0.317, 0.1, -0.017, 0.047],
    [0.335, 0.099, -0.009, 0.046],
    [0.353, 0.096, 0.002, 0.044],
    [0.37, 0.091, 0.012, 0.042],
    [0.383, 0.086, 0.018, 0.041],
    [0.399, 0.081, 0.021, 0.039],
    [0.414, 0.079, 0.022, 0.0375],
    [0.428, 0.078, 0.023, 0.036],
    [0.441, 0.076, 0.025, 0.035],
    [0.456, 0.071, 0.027, 0.033],
    [0.47, 0.067, 0.029, 0.03],
    [0.483, 0.064, 0.03, 0.025],
    [0.491, 0.062, 0.032, 0.02],
    [0.496, 0.059, 0.034, 0.014],
    [0.499, 0.055, 0.037, 0.008],
    [0.5, 0.05, 0.042, 0.002],
  ];
  const lower = [
    [0.29, 0.052, -0.029, 0.033],
    [0.324, 0.041, -0.019, 0.042],
    [0.347, 0.032, -0.01, 0.041],
    [0.363, 0.029, -0.006, 0.04],
    [0.379, 0.028, -0.003, 0.037],
    [0.398, 0.027, 0.001, 0.035],
    [0.416, 0.028, 0.004, 0.033],
    [0.438, 0.03, 0.007, 0.03],
    [0.455, 0.032, 0.009, 0.027],
    [0.471, 0.034, 0.012, 0.023],
    [0.482, 0.035, 0.016, 0.0185],
    [0.489, 0.034, 0.021, 0.012],
    [0.492, 0.032, 0.025, 0.006],
    [0.493, 0.03, 0.028, 0.002],
  ];
  loft(0, "x", upper);
  loft(1, "x", lower);
  // The narrow dorsal fold runs into the tail, starting ahead of the gill.
  loft(2, "x", [
    [-0.498, 0.003, -0.001, 0.001],
    [-0.472, 0.024, 0.002, 0.002],
    [-0.438, 0.036, 0.009, 0.003],
    [-0.37, 0.055, 0.015, 0.006],
    [-0.29, 0.067, 0.023, 0.008],
    [-0.21, 0.074, 0.021, 0.01],
    [-0.14, 0.081, 0.022, 0.009],
    [-0.07, 0.084, 0.026, 0.009],
    [0.014, 0.084, 0.026, 0.008],
    [0.08, 0.085, 0.029, 0.007],
    [0.13, 0.088, 0.037, 0.006],
    [0.19, 0.091, 0.045, 0.005],
    [0.242, 0.095, 0.062, 0.004],
    [0.278, 0.099, 0.076, 0.003],
    [0.305, 0.099, 0.084, 0.001],
  ]);
  // Fleshy web behind the teeth. Its lower margin travels with the chin.
  loft(3, "x", [
    [0.338, 0.053, -0.004, 0.035],
    [0.365, 0.039, 0.007, 0.034],
    [0.382, 0.033, 0.01, 0.029],
    [0.393, 0.031, 0.014, 0.022],
    [0.401, 0.029, 0.019, 0.013],
    [0.409, 0.027, 0.022, 0.004],
  ]);
  for (const sign of [-1, 1]) {
    loft(4, "x", [
      [0.474, 0.063, 0.055, 0.0048, sign * 0.013],
      [0.486, 0.065, 0.058, 0.0036, sign * 0.016],
      [0.496, 0.067, 0.061, 0.003, sign * 0.018],
      [0.5, 0.068, 0.061, 0.0037, sign * 0.019],
      [0.501, 0.067, 0.062, 0.0025, sign * 0.019],
    ]);
  }
  // Rounded corneas project beyond the head from front and oblique views.
  pair(5, [
    [0.026, 0.443, 0.419, 0.011, 0.061],
    [0.033, 0.443, 0.419, 0.011, 0.061],
    [0.037, 0.44, 0.422, 0.009, 0.061],
    [0.039, 0.437, 0.425, 0.006, 0.061],
    [0.04, 0.432, 0.43, 0.001, 0.061],
  ]);

  function tooth(bottom, x, side, reach, length) {
    const rings = bottom ? lower : upper;
    const i = rings.findIndex((r) => r[0] >= x);
    const a = rings[i - 1],
      b = rings[i];
    const t = (x - a[0]) / (b[0] - a[0]);
    const [, hi, lo, width] = a.map((v, j) => v + (b[j] - v) * t);
    const dir = bottom ? 1 : -1;
    const gum =
      (hi + lo + dir * (hi - lo) * Math.sqrt(1 - reach * reach)) * 0.5;
    const root = Math.min(0.0024, length * 0.26);
    const z = side * width * reach;
    const rows = [
      [gum - dir * root * 1.4, x + root, x - root, root, z],
      [
        gum + dir * length * 0.38,
        x + root * 0.64,
        x - root * 0.83,
        root * 0.72,
        z * 0.98,
      ],
      [
        gum + dir * length,
        x - length * 0.29 + 0.00018,
        x - length * 0.29 - 0.00018,
        0.00018,
        z * 0.94,
      ],
    ];
    loft(bottom ? 7 : 6, "y", bottom ? rows : rows.reverse());
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const x = 0.395 + i * 0.0102;
      const tall = giant && i > 3;
      tooth(
        false,
        x,
        side,
        0.61,
        tall
          ? 0.011 + 0.003 * Math.sin(i * 1.86)
          : 0.0065 + 0.001 * Math.cos(i),
      );
      tooth(true, x - 0.004, side, 0.68, 0.006 + 0.0014 * Math.sin(i * 2.1));
      if (!giant && i % 2 === 0) tooth(false, x + 0.004, side, 0.36, 0.006);
    }
    // White-eyed morays have small cones even in the inner row.
    for (const x of [0.456, 0.467, 0.479])
      tooth(true, x, side, 0.34, giant ? 0.012 : 0.0064);
  }
  for (const x of [0.476, 0.488]) tooth(false, x, 0, 0, giant ? 0.012 : 0.0066);
}

export const morayStroke = `
  // Inhale through the mouth. Throat expansion trails the jaw and the
  // gill aperture widens as the jaw comes back up. Remain at the den lip.
  float phase=stroke+.14*sin(stroke*.47);
  float gape=.5+.5*sin(phase-.21*cos(phase));
  float pump=.5+.5*sin(phase-.69);
  float aperture=.5+.5*sin(phase-2.05);
  float a=-.026-(.295+.034*sin(stroke*.29))*gape;
  float lowerJaw=abs(limb-1.)<.5||limb>6.5 ? 1. : 0.;
  if(abs(limb-3.)<.5) lowerJaw=1.-smoothstep(.013,.029,position.y);
  if(lowerJaw>0.){
    float angle=a*lowerJaw;
    mat2 jaw=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
    vec2 hinge=vec2(.346,.024);
    body.xy=hinge+jaw*(body.xy-hinge);
    objectNormal.xy=jaw*objectNormal.xy;
  }
  float neck=exp(-pow(abs(position.x-.284)*15.,2.))*(1.-smoothstep(.003,.059,position.y));
  body.z*=1.+.067*neck*pump;
  body.y-=.0072*neck*pump;
  float vent=1.-smoothstep(.004,.023,length((position.xy-vec2(.267,.015))*vec2(1.,.72)));
  body.z*=1.+.056*vent*aperture;
  // Use the derivative of the travelling bend for the rigid head turn.
  // The mouth and snout share a single transform, even when withdrawn.
  float xCurve=min(position.x,.32);
  float dist=clamp(xCurve+feeding,0.,.7);
  float wave=stroke*.39+dist*9.7+.24*sin(stroke*.23);
  float t=clamp(dist/.32,0.,1.);
  float amp=.033*t*t*(3.-2.*t);
  float slope=amp*9.7*cos(wave)+.61875*t*(1.-t)*sin(wave);
  float tilt=atan(slope);
  mat2 turn=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
  body.xz=vec2(xCurve,amp*sin(wave))+turn*vec2(body.x-xCurve,body.z);
  objectNormal.xz=turn*objectNormal.xz;
`;
export const morayPaint = (eye, giant = false) => `
  // Object coordinates stay attached to the resting skin as it flexes.
  // The two flanks sample different parts of the field.
  vec2 st=vec2(x+.31*p.z,y+.24*z);
  float head=smoothstep(.275,.415,x);
  float mottling=grain(mat2(22.,16.,-16.,22.)*st+vec2(51.,26.))+.53*grain(st*61.);
  float flecks=grain(st*157.);
  vec2 mottles=st*vec2(23.,24.)+mottling*.31;
  vec2 cell=floor(mottles);
  vec2 offset=vec2(hashCell(cell),hashCell(cell+19.))-.5;
  float edge=length(fract(mottles)-.5+offset*.28)+.085*flecks;
  float spots=mark(.12+.21*hashCell(cell+5.),edge);
  vec2 fine=st*vec2(91.,104.)+.42*mottling;
  vec2 tile=floor(fine);
  float seed=hashCell(tile+15.);
  float d=length(fract(fine)-.5+.34*(vec2(seed,hashCell(tile))-.5));
  float freckles=mark(.08+.21*seed,d)*(1.-smoothstep(.7,1.6,fwidth(d)));
  vec3 paint;
  ${
    giant
      ? `
    paint=mix(vec3(.405,.284,.17),vec3(.684,.529,.331),smoothstep(-.51,.46,mottling));
    paint=mix(paint,vec3(.743,.575,.34),head*.39);
    paint*=1.-.69*spots*(1.-head);
    paint*=1.-mix(.29,.64,head)*freckles;
  `
      : `
    paint=mix(vec3(.375,.284,.188),vec3(.855,.757,.562),smoothstep(-.43,.41,mottling*.87+flecks*.39));
    paint*=1.-.48*freckles-.16*spots;
    paint=mix(paint,vec3(.485,.419,.444)+mottling*.065,head*.86);
  `
  }
  paint+=flecks*.071;
  paint=mix(paint,vec3(.829,.733,.594),.33*(1.-smoothstep(-.049,.018,y)));
  if(part>1.5&&part<2.5) paint*=.79+.12*cos(x*661.+y*51.);
  if(part<1.5 && x>.351) {
    // Dark mouth lining, a narrow moist lip and sensory pores.
    float edgeY=.021+.113*(x-.396);
    float lip=part<.5 ? y-edgeY : edgeY+.006-y;
    float lining=(1.-smoothstep(.002,.009,lip))*(1.-smoothstep(.485,.5,x));
    paint=mix(paint,vec3(.21,.114,.089),lining*.86);
    paint+=vec3(.105,.059,.039)*mark(.0017,abs(lip-.007));
    float pit=length(vec2(fract((x-.381)*51.)-.5,(lip-.011)*51.));
    paint*=1.-.64*mark(.072,pit)*smoothstep(.368,.404,x);
  }
  if(part>2.5&&part<3.5) paint=mix(vec3(.087,.043,.034),vec3(.316,.137,.095),smoothstep(.358,.403,x));
  if(part>3.5&&part<4.5) {
    paint*=.75+.19*smoothstep(.061,.067,y);
    paint*=1.-.89*smoothstep(.4999,.501,x);
  }
  if(part>4.5&&part<5.5){
    ${eye}
  }
  if(part>5.5) paint=mix(vec3(.695,.57,.401),vec3(.947,.899,.747),smoothstep(.015,.033,y));
  if(part<.5){
    float orbit=length(p.xy-vec2(.431,.061));
    paint*=1.-.46*mark(.014,orbit);
    paint+=.077*mark(.0014,abs(orbit-.015));
    paint*=1.-.77*mark(.0023,length(p.xy-vec2(.448,.065)));
    vec2 slit=p.xy-vec2(.267,.015);
    ${giant ? "paint*=1.-.85*mark(.027+.012*mottling,length(slit));" : ""}
    float gill=length(vec2(slit.x-.18*slit.y,.39*slit.y));
    paint+=.109*mark(.0014,abs(gill-.0055));
    paint*=1.-.91*mark(.0041,gill);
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

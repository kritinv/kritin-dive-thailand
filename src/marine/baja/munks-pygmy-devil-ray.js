// Mobula munkiana. Scale is disc width in metres. The school is one
// passing group, not an estimate of the total regional aggregation.
// Smithsonian colour pattern and anatomy
// https://biogeodb.stri.si.edu/sftep/en/thefishes/species/271
// Southern Gulf observations, seasonality and 1.30 m maximum disc width
// https://link.springer.com/article/10.1007/s00227-023-04314-0
function build({ body, loft, pair, oval }) {
  body(
    [
      [-0.235, 0.011, -0.008, 0.014],
      [-0.18, 0.022, -0.013, 0.047],
      [-0.09, 0.038, -0.019, 0.087],
      [0.014, 0.049, -0.028, 0.107],
      [0.1, 0.057, -0.031, 0.095],
      [0.15, 0.053, -0.033, 0.072],
      [0.184, 0.046, -0.032, 0.067],
      [0.202, 0.033, -0.025, 0.061],
      [0.215, 0.02, -0.012, 0.042],
      [0.218, 0.009, 0.003, 0.019],
    ],
    1,
  );
  // Strongly pointed triangular disc with an arched trailing edge.
  pair(1, [
    [0.034, 0.171, -0.211, 0.022, 0.002],
    [0.081, 0.164, -0.18, 0.032, 0.001],
    [0.125, 0.149, -0.155, 0.029, 0.001],
    [0.2, 0.12, -0.118, 0.023, 0.001],
    [0.272, 0.086, -0.101, 0.018, 0.001],
    [0.354, 0.047, -0.103, 0.013, 0.006],
    [0.421, 0.006, -0.1, 0.009, 0.012],
    [0.466, -0.028, -0.094, 0.007, 0.022],
    [0.491, -0.061, -0.086, 0.005, 0.029],
    [0.5, -0.076, -0.081, 0.001, 0.032],
  ]);
  loft(2, "y", [
    [0.006, -0.121, -0.204, 0.01],
    [0.032, -0.147, -0.194, 0.008],
    [0.051, -0.172, -0.198, 0.005],
    [0.059, -0.187, -0.201, 0.001],
  ]);
  loft(3, "x", [
    [-0.682, -0.059, -0.061, 0.0009],
    [-0.632, -0.043, -0.047, 0.0015],
    [-0.493, -0.012, -0.016, 0.002],
    [-0.341, 0.002, -0.004, 0.003],
    [-0.272, 0.006, -0.003, 0.004],
    [-0.193, 0.011, -0.006, 0.01],
  ]);
  for (const s of [-1, 1]) {
    loft(4, "x", [
      [0.146, 0.037, -0.018, 0.019, s * 0.061],
      [0.191, 0.027, -0.016, 0.018, s * 0.068],
      [0.225, 0.011, -0.02, 0.014, s * 0.068],
      [0.255, 0.002, -0.024, 0.009, s * 0.062],
      [0.264, -0.008, -0.02, 0.004, s * 0.06],
    ]);
    oval(5, 0.184, 0.022, s * 0.071, 0.014, 0.012, 0.009);
  }
}
export const munksRay = {
  name: "Munk's pygmy devil ray",
  build,
  sizes: Array.from(
    { length: 36 },
    (_, i) => 1.079 + 0.194 * Math.cos(3.773 * i),
  ),
  speed: 1.47,
  rate: 3.91,
  track: [
    [29, 1, 14.7],
    [39, -17, 11],
    [36, -43, 7],
    [18, -58, 4],
    [-10, -59, 6],
    [-30, -23, 9],
    [-24, 9, 7],
    [-11, 17, 10.4],
    [4, 15, 11.1],
    [18, 10, 11.9],
  ],
  bend: `
 if(limb>.5 && limb<1.5){
   // Progressive shoulder-to-tip lag and a chordwise travelling wave.
   float span=max(0.,abs(position.z)-.067);
   float reach=span/.433;
   float a=stroke-reach*1.51+position.x*2.6;
   float angle=sign(position.z)*feeding*(.54+.42*reach)*sin(a);
   mat2 roll=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
   vec2 joint=vec2(0.,sign(position.z)*min(.067,abs(position.z)));
   body.yz=joint+roll*(body.yz-joint);
   body.y+=.042*reach*cos(a)*position.x;
   objectNormal.yz=roll*objectNormal.yz;
 }else if(limb>2.5 && limb<3.5){
   float tail=max(0.,-position.x-.184);
   body.z+=.39*tail*tail*sin(position.x*9.4+stroke*.48);
   body.y+=.28*tail*tail*sin(position.x*6.3+stroke*.74);
 }`,
  paint: `
 float underside=1.-smoothstep(-.009,.001,y-.024*z);
 vec3 paint=vec3(.246,.239,.303);
 if(part<1.5){
   float collar=x-.069+.61*z;
   paint*=1.-.51*(1.-smoothstep(.011,.041,abs(collar)));
   paint+=.225*(1.-smoothstep(.014,.056,abs(collar-.061)));
   paint+=.15*smoothstep(.15,.178,x+.5*z);
   vec3 ventral=mix(vec3(.93,.942,.915),vec3(.405,.484,.581),smoothstep(.18,.34,z));
   paint=mix(paint,ventral,underside);
   if(part<.5 && y<0.){
     float gill=x-.123+.41*z;
     float row=abs(fract(53.*gill+.5)-.5);
     if(gill>-.084 && gill<.006 && z>.015 && z<.069)
       paint*=1.-.84*mark(.085,row);
     paint*=1.-.94*mark(.0034,abs(x-.191+2.8*z*z))*(1.-smoothstep(.039,.048,z));
   }
   if(y>.006 && z>.04) paint*=1.-.94*mark(.006,length(vec2((x-.141)*.54,y-.023)));
 }else if(part>4.5) paint=iris(paint,(p.xy-vec2(.184,.022))/.0093);
 else if(part>3.5) paint+=.64*underside;
 else if(part<2.5) paint+=.18*smoothstep(.001,.007,z);
 paint+=.061*grain((p.xz+.38*p.yy)*181.);
 `,
};

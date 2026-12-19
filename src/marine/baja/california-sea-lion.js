// Zalophus californianus. Females and smaller juveniles beside Los Islotes.
// Adult outline, external ears, whiskers and broad propulsive foreflippers
// https://www.fisheries.noaa.gov/species/california-sea-lion
// https://www.fisheries.noaa.gov/feature-story/it-seal-or-sea-lion
// CONANP describes a resident colony and seasonal breeding restrictions.
// https://conanp.gob.mx/conanp/dominios/islasgc/BCS/ARCHIVOS/INSULARIO/pnaes0709.pdf#page=2
// https://www.gob.mx/conanp/prensa/conanp-destaca-el-exito-en-la-conservacion-del-lobo-marino-de-california
const { cos, sin } = Math;
function build({ body, pair, loft, oval }) {
  body([
    [-0.354, 0.008, -0.017, 0.009],
    [-0.323, 0.028, -0.032, 0.041],
    [-0.26, 0.046, -0.054, 0.059],
    [-0.192, 0.057, -0.067, 0.082],
    [-0.106, 0.076, -0.089, 0.089],
    [-0.019, 0.09, -0.106, 0.098],
    [0.074, 0.097, -0.105, 0.099],
    [0.145, 0.097, -0.092, 0.096],
    [0.198, 0.089, -0.069, 0.079],
    [0.245, 0.08, -0.043, 0.061],
    [0.288, 0.083, -0.027, 0.051],
    [0.318, 0.098, -0.021, 0.056],
    [0.351, 0.107, -0.019, 0.06],
    [0.386, 0.102, -0.018, 0.059],
    [0.41, 0.086, -0.014, 0.055],
    [0.432, 0.067, -0.009, 0.046],
    [0.461, 0.061, 0.003, 0.038],
    [0.484, 0.056, 0.01, 0.027],
    [0.495, 0.045, 0.02, 0.013],
  ]);
  pair(1, [
    [0.058, 0.166, 0.052, 0.028, -0.033],
    [0.102, 0.163, 0.034, 0.027, -0.041],
    [0.149, 0.128, 0.004, 0.019, -0.044],
    [0.198, 0.062, -0.036, 0.013, -0.048],
    [0.247, -0.006, -0.074, 0.009, -0.056],
    [0.276, -0.041, -0.092, 0.006, -0.065],
    [0.296, -0.075, -0.091, 0.003, -0.067],
    [0.299, -0.083, -0.089, 0.001, -0.067],
  ]);
  // The steering hind flippers flatten behind the pelvis and separate
  // distally, with five scallops in their fleshy trailing fringes.
  const toes = [];
  for (let j = 0; j <= 30; j++) {
    const t = j / 30;
    const x = -0.467 - 0.022 * sin(Math.PI * t) + 0.009 * cos(10 * Math.PI * t);
    const base = -0.276 - 0.18 * t ** 2;
    toes.push([
      0.005 + 0.102 * t,
      base,
      x,
      0.009 + 0.012 * (1 - t) ** 3,
      -0.006 - 0.023 * t + 0.004 * sin(10 * Math.PI * t),
    ]);
  }
  pair(2, toes);
  oval(3, 0.488, 0.045, 0, 0.012, 0.014, 0.025);
  for (const side of [-1, 1]) {
    oval(4, 0.396, 0.061, side * 0.052, 0.015, 0.014, 0.009);
    oval(5, 0.466, 0.029, side * 0.023, 0.024, 0.018, 0.017);
    // Slender pinnae fold back from the cheek.
    loft(6, "x", [
      [0.302, 0.056, 0.049, 0.003, side * 0.054],
      [0.325, 0.057, 0.04, 0.007, side * 0.057],
      [0.343, 0.052, 0.037, 0.008, side * 0.056],
      [0.352, 0.05, 0.038, 0.004, side * 0.054],
    ]);
    for (let i = 0; i < 12; i++) {
      const x = 0.457 + (0.025 * (i % 4)) / 3;
      const y = 0.018 + 0.009 * Math.floor(i / 4);
      const length = 0.059 + 0.021 * cos(2.4 * i),
        rows = [];
      for (let j = 0; j <= 4; j++) {
        const t = j / 4;
        const px = x + t * (0.013 * sin(i * 2.5) - 0.045 * t);
        const half = 0.00027 + 0.00093 * (1 - t);
        rows.push([
          side * (0.028 + t * length),
          px + half,
          px - half,
          half,
          y + t * (0.012 * (i % 3) - 0.016) - t * t * 0.013,
        ]);
      }
      loft(7, "z", side === 1 ? rows : rows.reverse());
    }
  }
}
export const californiaSeaLion = {
  name: "California sea lion",
  build,
  sizes: [1.38, 1.71, 1.21, 1.56, 1.82, 1.27, 1.12, 1.67],
  speed: 1.67,
  rate: 4.3,
  track: [
    [9, 16.7, 4.2],
    [17, 18.1, 3.6],
    [26, 17.9, 2.2],
    [31, 15.6, 3.7],
    [27, 13.5, 3.1],
    [16, 13.8, 2.5],
    [7, 13, 3.8],
    [0.5, 14.4, 2.6],
    [-12, 12.6, 2.1],
    [-21, 14.9, 2.9],
    [-18, 18.5, 3.6],
    [-8, 17.6, 2.4],
    [0.5, 18.5, 2.8],
  ],
  bend: `
 if(limb>.5 && limb<1.5){
   // Foreflipper lift, downward power stroke, then a caudal sweep into
   // a tucked glide. The distal margin flexes behind the wrist.
   float reach=smoothstep(.087,.301,abs(position.z));
   float a=stroke-.65*reach;
   float sweep=sign(position.z)*(.32-.43*feeding*cos(a));
   float lift=sign(position.z)*(.095+.66*feeding*sin(a));
   mat2 roll=mat2(cos(lift),sin(lift),-sin(lift),cos(lift));
   mat2 pull=mat2(cos(sweep),sin(sweep),-sin(sweep),cos(sweep));
   vec3 root=vec3(.109,-.04,.084*sign(position.z));
   body-=root;
   body.xz=pull*body.xz;
   body.yz=roll*body.yz;
   body+=root;
   objectNormal.xz=pull*objectNormal.xz;
   objectNormal.yz=roll*objectNormal.yz;
 }else{
   float back=smoothstep(.043,.482,-position.x);
   body.z+=back*(.066*sin(.38*stroke+position.x*2.)+.013*sin(1.2*stroke));
   body.y+=.035*back*sin(.69*stroke+position.x*3.);
   if(limb>1.5 && limb<2.5){
     body.y+=.157*sin(.47*stroke)*position.z;
     body.z+=.017*sign(position.z)*sin(.69*stroke);
   }
 }
 // The neck leads the roll. Apply the same transformation to the eyes,
 // ear flaps, muzzle and vibrissae as to the skull.
 float neck=smoothstep(.191,.341,position.x);
 float yaw=.149*neck*sin(.384*stroke);
 mat2 look=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw));
 body.xz=look*(body.xz-vec2(.198,0.))+vec2(.198,0.);
 objectNormal.xz=look*objectNormal.xz;
 `,
  paint: `
 float hairs=grain(vec2(x*126.,(y+.24*z-.186*x)*1012.));
 float mottled=grain(vec2(x*21.,(y+z*.62)*75.));
 float belly=1.-smoothstep(-.09,.023,y-.12*x);
 vec3 paint=mix(vec3(.327,.235,.159),vec3(.644,.506,.356),belly);
 if(part<.5){
   paint+=.152*smoothstep(.299,.474,x);
   float socket=length(vec2(x-.396,y-.061));
   paint*=.4+.6*smoothstep(.012,.028,socket);
   float crease=y-.019-.54*(x-.457);
   paint*=1.-.91*mark(.0018,abs(crease))*smoothstep(.422,.471,x);
   paint+=.072*mottled+.088*hairs;
 }else if(part<2.5){
   paint=vec3(.179,.119,.091)+.083*mottled;
   paint+=.03*cos((x+.61*z)*310.);
 }else if(part<3.5){
   paint=vec3(.123,.094,.079);
   paint*=1.-.91*mark(.0043,length(vec2(z-.011,y-.047)));
 }else if(part<4.5){
   vec2 q=(p.xy-vec2(.396,.061))/.014;
   paint=mix(vec3(.074,.046,.031),vec3(.019,.018,.014),mark(.78,length(q)));
   paint+=.84*mark(.198,length(q-vec2(.22,.26)));
 }else if(part<5.5){
   paint=vec3(.74,.636,.519)+.12*hairs;
   paint*=1.-.53*smoothstep(.23,.42,grain(p.xy*177.));
 }else if(part>6.5){
   paint=vec3(.924,.832,.681);
 }
 `,
};

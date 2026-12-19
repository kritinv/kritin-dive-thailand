// Megaptera novaeangliae. A 13.5 m adult in the deeper water beyond El Cantil.
// Winter occurrence in the area is regional evidence. Its route is illustrative.
// https://www.visitloscabos.travel/blog/post/the-baja-marine-wildlife-calendar-whats-swimming-in-los-cabos-and-when/
// https://www.fisheries.noaa.gov/species/humpback-whale
// https://media.fisheries.noaa.gov/2021-04/Biological%20Report_HWCH_081420_updated_508.pdf#page=14
const { sin, cos } = Math;
function build({ body, loft, pair, oval }) {
  // The upper jaw is broad, flattened and gently arched. The ventral
  // pouch extends behind the roots of the pectorals before tapering.
  body([
    [-0.453, 0.008, -0.005, 0.008],
    [-0.426, 0.015, -0.012, 0.017],
    [-0.389, 0.021, -0.018, 0.016],
    [-0.328, 0.035, -0.032, 0.014],
    [-0.264, 0.048, -0.044, 0.022],
    [-0.213, 0.059, -0.049, 0.032],
    [-0.173, 0.074, -0.052, 0.038],
    [-0.124, 0.076, -0.059, 0.05],
    [-0.054, 0.077, -0.072, 0.066],
    [0.041, 0.084, -0.086, 0.081],
    [0.126, 0.087, -0.092, 0.089],
    [0.199, 0.082, -0.087, 0.09],
    [0.238, 0.077, -0.078, 0.087],
    [0.28, 0.079, -0.069, 0.083],
    [0.321, 0.066, -0.06, 0.077],
    [0.372, 0.051, -0.049, 0.066],
    [0.418, 0.041, -0.038, 0.056],
    [0.465, 0.032, -0.024, 0.041],
    [0.489, 0.026, -0.012, 0.026],
    [0.498, 0.015, -0.003, 0.012],
    [0.5, 0.008, 0.005, 0.002],
  ]);
  // Serrated trailing edge with a V notch where the flukes meet.
  const fluke = [];
  for (let j = 0; j <= 36; j++) {
    const t = j / 36;
    fluke.push([
      0.0001 + 0.18 * t,
      -0.357 - 0.112 * t * t + 0.011 * sin(Math.PI * t),
      -0.499 + 0.037 * Math.exp(-19 * t) + 0.028 * t + 0.0035 * sin(63 * t),
      0.0135 * (1 - t ** 1.7) + 0.0005,
      0.007 * t - 0.015 * sin(3.14 * t),
    ]);
  }
  pair(1, fluke);
  const flipper = [];
  for (let j = 0; j <= 60; j++) {
    const s = j / 60;
    const knob = 0.008 * (0.5 + 0.5 * cos(66 * s + 1.5 * sin(s * 8))) ** 3;
    const front = 0.184 - 0.135 * s - 0.049 * s * s;
    const chord = (0.077 + 0.029 * sin(4.4 * s)) * (1 - s ** 5);
    flipper.push([
      0.045 + 0.271 * s,
      front + knob,
      front - chord - 0.002 - 0.0025 * sin(70 * s),
      0.014 * (1 - s ** 1.4) + 0.0006,
      -0.023 - 0.082 * s - 0.019 * sin(3.3 * s),
    ]);
  }
  pair(2, flipper);
  loft(3, "y", [
    [0.062, -0.119, -0.232, 0.019],
    [0.075, -0.146, -0.211, 0.012],
    [0.087, -0.163, -0.197, 0.006],
    [0.096, -0.178, -0.2, 0.003],
    [0.099, -0.191, -0.197, 0.0005],
  ]);
  // Crown tubercles sit on three longitudinal rows. Patches around them
  // catch the caustics separately from the dark slate skin of the head.
  for (const side of [-1, 0, 1])
    for (let i = 0; i < 9; i++) {
      const t = i / 8,
        x = 0.319 + 0.16 * t;
      const z = side * (0.043 - 0.017 * t * t);
      const high = 0.066 - 0.059 * t + 0.023 * t * t;
      const drop =
        (0.061 - 0.04 * t) *
        (1 - Math.sqrt(1 - (z / (0.077 - 0.043 * t ** 1.6)) ** 2));
      const radius = 0.0061 + 0.0017 * sin(5 * i + side);
      oval(4, x, high - drop - 0.0015, z, radius, radius * 0.98, radius * 0.83);
    }
  for (const s of [-1, 1]) {
    oval(5, 0.245, -0.002, s * 0.085, 0.009, 0.006, 0.004);
    oval(6, 0.276, 0.078, s * 0.009, 0.016, 0.0039, 0.005);
  }
}
export const humpbackWhale = {
  name: "Humpback whale",
  build,
  sizes: [13.5],
  speed: 1.59,
  rate: 1.46,
  // Long passages take the whale past the ledge, then offshore to breathe.
  track: [
    [22, 0, 7.6],
    [24, 23, 8],
    [21, 49, 10],
    [24, 65, 8],
    [37, 74, 6],
    [51, 65, 5],
    [53, 30, 7],
    [48, 7, 9],
    [45, -21, 7],
    [48, -52, 8],
    [41, -71, 11],
    [25, -72, 10],
    [19, -57, 8],
    [22, -24, 6.4],
  ],
  // The root of the flukes leads the tips. A changing angle of attack
  // carries both lobes through a single stroke as the peduncle flexes.
  bend: `
 float u=clamp((.027-position.x)/.449,0.,1.);
 float a=stroke-2.13*u;
 float amp=.114*feeding;
 float kick=amp*u*u*sin(a);
 float tilt=amp*u*(2.*sin(a)-2.13*u*cos(a))/.449;
 if(limb>.5 && limb<1.5){
   float feather=.22*cos(a-.36);
   kick+=(position.x+.417)*feather;
   tilt-=feather;
 }
 body.y+=kick;
 body.x+=1.34*kick*kick;
 objectNormal.x+=tilt*objectNormal.y;
 if(limb>1.5 && limb<2.5){
   float roll=sign(position.z)*(.093*sin(stroke*.43+position.z*4.2)+.041*cos(stroke-.45));
   mat2 sweep=mat2(cos(roll),sin(roll),-sin(roll),cos(roll));
   vec2 joint=vec2(-.029,sign(position.z)*.069);
   body.yz=joint+sweep*(body.yz-joint);
   objectNormal.yz=sweep*objectNormal.yz;
 }`,
  paint: `
 float broken=grain(vec2(x+p.z*.73,y+p.z*.83)*34.);
 vec3 paint=vec3(.177,.209,.224)+.052*broken;
 if(part<.5){
   float pale=1.-smoothstep(-.081,-.031,y+.013*broken-.018*sin(8.*x));
   paint=mix(paint,vec3(.73,.751,.748),pale);
   // Parallel longitudinal grooves fan out on the throat and fade at the belly.
   if(y<0. && x>-.06){
     float s=atan(z,-y+.0001);
     float pleat=cos(38.*s+2.*x+.6*sin(19.*x));
     float detail=1.-smoothstep(.018,.055,fwidth(s));
     float mask=smoothstep(-.06,.095,x)*(1.-smoothstep(1.02,1.52,s));
     paint*=1.-detail*mask*(.09+.31*pow(.5+.5*pleat,4.));
   }
   float jaw=y+.012-.021*smoothstep(.216,.485,x)+.007*sin((x-.26)*14.);
   float lip=smoothstep(.21,.25,x);
   paint*=1.-.91*lip*mark(.0021,abs(jaw));
   paint+=.132*lip*mark(.0014,abs(jaw+.0036));
   float shoulder=length(vec2(x-.151,y+.033));
   paint*=.68+.32*smoothstep(.036,.069,shoulder);
 }else if(part<1.5 || (part>1.5 && part<2.5)){
   float lightSide=part<1.5?-y-.005:-y-.02-.29*z;
   float mottled=grain(p.xz*84.)+.49*grain(p.xz*209.);
   float patches=smoothstep(.02,.17,mottled+lightSide*22.+(part>1.5?.11:-.04));
   paint=mix(paint,vec3(.877,.881,.828),patches);
 }else if(part>3.5 && part<4.5){
   paint+=.14+.177*grain(p.xz*332.);
 }else if(part>4.5 && part<5.5){
   paint=iris(paint,(p.xy-vec2(.245,-.002))/.0041);
 }else if(part>5.5){
   paint*=1.-.97*mark(.0026,abs(z-.009+.218*(x-.276)));
 }
 // Fine scars, salt-and-pepper flecks and darker weathering.
 vec2 speck=vec2(x+.19*p.z,y+.73*p.z);
 float barnacle=grain(speck*196.);
 paint+=.042*grain(speck*449.)+vec3(.68,.62,.48)*smoothstep(.27,.47,barnacle)*smoothstep(.21,.37,x);
 paint+=.106*mark(.0008,abs(y-.018+1.4*(x+.074)))*(1.-smoothstep(.01,.039,abs(y)));
 `,
};

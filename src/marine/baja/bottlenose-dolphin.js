// Tursiops truncatus. Pod sizes and timing are game choices. Acoustic
// monitoring in La Paz and park records support regional presence.
// https://www.fisheries.noaa.gov/species/common-bottlenose-dolphin
// https://pmc.ncbi.nlm.nih.gov/articles/PMC9123887/
// https://conanp.gob.mx/conanp/dominios/ramsar/docs/sitios/FIR_RAMSAR/Baja_California_Sur/Parque%20Nacional%20Cabo%20Pulmo/Mexico%20Parque%20Nacional%20Cabo%20Pulmo%20RIS%20S%202008.pdf#page=9
function build({ body, pair, loft, oval }) {
  // A thick, short beak extends forwards below a pronounced melon.
  body([
    [-0.445, 0.009, -0.008, 0.009],
    [-0.405, 0.021, -0.022, 0.013],
    [-0.35, 0.03, -0.029, 0.014],
    [-0.262, 0.04, -0.036, 0.023],
    [-0.184, 0.052, -0.042, 0.035],
    [-0.081, 0.068, -0.057, 0.058],
    [0.015, 0.085, -0.073, 0.076],
    [0.12, 0.093, -0.083, 0.085],
    [0.2, 0.085, -0.082, 0.081],
    [0.278, 0.073, -0.071, 0.073],
    [0.33, 0.067, -0.061, 0.066],
    [0.372, 0.06, -0.052, 0.06],
    [0.404, 0.043, -0.043, 0.049],
    [0.422, 0.019, -0.037, 0.036],
    [0.428, 0.001, -0.034, 0.031],
    [0.435, 0.003, -0.032, 0.029],
    [0.476, 0.005, -0.025, 0.021],
    [0.495, 0.001, -0.019, 0.016],
    [0.5, -0.006, -0.012, 0.006],
  ]);
  // Recurved dorsal and swept, narrow pectorals.
  loft(3, "y", [
    [0.047, 0.109, -0.107, 0.025],
    [0.077, 0.065, -0.09, 0.019],
    [0.092, 0.035, -0.068, 0.013],
    [0.109, 0.015, -0.063, 0.01],
    [0.126, -0.001, -0.064, 0.008],
    [0.146, -0.026, -0.074, 0.006],
    [0.156, -0.041, -0.078, 0.004],
    [0.164, -0.058, -0.082, 0.003],
    [0.167, -0.074, -0.082, 0.0005],
  ]);
  pair(2, [
    [0.037, 0.238, 0.171, 0.016, -0.045],
    [0.069, 0.227, 0.141, 0.014, -0.065],
    [0.094, 0.194, 0.117, 0.01, -0.092],
    [0.117, 0.15, 0.095, 0.008, -0.116],
    [0.132, 0.122, 0.069, 0.006, -0.129],
    [0.144, 0.083, 0.056, 0.003, -0.135],
    [0.15, 0.059, 0.054, 0.001, -0.136],
  ]);
  pair(1, [
    [0, -0.373, -0.475, 0.012, 0],
    [0.024, -0.371, -0.496, 0.014, 0],
    [0.049, -0.378, -0.487, 0.011, 0.003],
    [0.079, -0.396, -0.477, 0.009, 0.002],
    [0.111, -0.418, -0.473, 0.006, 0],
    [0.133, -0.45, -0.481, 0.004, -0.003],
    [0.148, -0.475, -0.491, 0.003, -0.007],
    [0.155, -0.496, -0.5, 0.0007, -0.01],
  ]);
  for (const side of [-1, 1])
    oval(4, 0.341, -0.006, side * 0.063, 0.013, 0.0083, 0.0048);
}
export const bottlenoseDolphin = {
  name: "Bottlenose dolphin",
  build,
  sizes: [2.86, 2.52, 2.22, 3.04, 2.61],
  speed: 2.68,
  rate: 5.78,
  track: [
    [7, 14, 8],
    [20, 12, 6.5],
    [38, 4, 7.4],
    [54, -17, 10],
    [49, -39, 8],
    [24, -48, 8],
    [-7, -29, 5],
    [-24, -6, 8.5],
    [-12, 11, 8],
  ],
  // Keep a separate passage inshore of the humpback and rejoin the
  // offshore lane beyond its turns, even with independent visit offsets.
  offshore: [
    [15.8, 6, 4.2],
    [14.8, -13, 4.5],
    [11, -36, 6],
    [11, -63, 7],
    [24, -84, 7],
    [47, -86, 7],
    [65, -52, 8],
    [62, -24, 8],
    [71, 18, 10],
    [67, 55, 6],
    [50, 84, 8],
    [25, 86, 8],
    [12, 67, 8],
    [13, 38, 6],
  ],
  bend: `
 // A caudally travelling flexion wave and actively pitched paired flukes.
 float u=clamp((.129-position.x)/.561,0.,1.);
 float a=stroke-3.27*u;
 float flex=.122*feeding;
 float kick=flex*u*u*sin(a);
 float tilt=flex*u*(2.*sin(a)-3.27*u*cos(a))/.561;
 if(limb>.5 && limb<1.5){
   float pitch=.35*cos(stroke-3.5)*feeding;
   kick+=pitch*(position.x+.422);
   tilt-=pitch;
 }
 body.y+=kick;
 body.x+=1.26*kick*kick;
 objectNormal.x+=tilt*objectNormal.y;
 if(limb>1.5 && limb<2.5){
   float angle=(.13*sin(.51*stroke)+.064*cos(stroke))*sign(position.z);
   mat2 curl=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
   vec2 pivot=vec2(-.055,.054*sign(position.z));
   body.yz=pivot+curl*(position.yz-pivot);
   objectNormal.yz=curl*objectNormal.yz;
 }
 `,
  paint: `
 vec3 paint=vec3(.225,.267,.308);
 if(part<.5){
   float grey=y+.015*sin(11.*x)+.025*sin(5.8*x);
   paint=mix(vec3(.634,.668,.69),paint,smoothstep(-.024,.075,grey));
   float belly=y+.028+.02*cos(6.9*x-.9);
   paint=mix(paint,vec3(.877,.871,.817),1.-smoothstep(-.019,.01,belly));
   float shoulder=length(vec2(x-.199-.31*(y+.037),1.37*(y+.043)));
   paint*=.48+.52*smoothstep(.027,.061,shoulder);
   // Dark eye stripe meets the beak and runs back towards the flipper.
   float band=abs(y+.008+.32*max(0.,.328-x));
   paint*=1.-.46*(1.-smoothstep(.003,.014,band))*smoothstep(.19,.33,x)*(1.-smoothstep(.34,.42,x));
   if(x>.321){
     float lip=y+.018-.007*cos((x-.472)*41.);
     paint*=1.-.9*smoothstep(.354,.369,x)*mark(.0016,abs(lip));
     paint+=.143*mark(.0024,abs(lip+.0042))*smoothstep(.373,.418,x);
     paint*=1.-.44*mark(.0021,abs(x-.43-.21*y))*smoothstep(-.014,.003,y);
   }
   if(y>.052){
     paint*=1.-.94*mark(.0022,abs(x-.303+9.*z*z))*(1.-smoothstep(.013,.016,z));
   }
   float rake=abs(fract(214.*(x+.82*y)+1.9*sin(y*14.))-.5);
   paint+=.092*mark(.105,rake)*(1.-smoothstep(.015,.026,length(vec2(x+.106+.89*y,y-.01))));
 }else if(part<2.5){
   paint+=.23*(1.-smoothstep(-.017,.005,part<1.5?y:y-.04+.69*z));
 }else if(part>3.5){
   paint=iris(paint,(p.xy-vec2(.341,-.006))/.0068);
 }
 paint+=.036*grain((p.xy+p.zz*vec2(.47,.21))*312.)+.027*grain(p.xy*49.);
 `,
};

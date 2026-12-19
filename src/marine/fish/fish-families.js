import {
  pectorals,
  tailFin,
  discFish,
  elongatedFish,
} from "./fish-geometry.js";

// Lengths are in metres. Site IDs restrict regional species. Scarcity
// limits the number of groups independently of each group's size.
export function reefResident(profile) {
  return { graze: false, period: 0.31 + profile.length * 0.96, ...profile };
}

// The Chumphon reports stop at "tuna". Keep the detailed dogtooth
// identification, rear lateral line and white fin tips specific to Tachai.
export function tunaPattern(dogtooth) {
  return `
    float ridge=.021+.017*x-.16*x*x;
    vec3 silver=mix(vec3(.94,.962,.937),vec3(.44,.66,.761),smoothstep(-.071,.024,y));
    vec3 color=mix(silver,vec3(.042,.129,.219),smoothstep(-.008,.019,y-ridge));
    float lateral=.006+.02*x+${dogtooth ? ".011*sin(39.*x)*smoothstep(.01,.14,-x)" : ".0"};
    color+=vec3(.062,.132,.135)*spot(.008,abs(y-lateral));
    color*=1.-.42*spot(.0018,abs(y-lateral));
    if(skinSection>.5){
      color=mix(vec3(.061,.135,.204),vec3(.348,.487,.532),smoothstep(.015,.133,abs(y)));
      if(x<-.14 && x>-.33 && abs(y)<.078)color=${dogtooth ? "vec3(.245,.381,.417)" : "vec3(.796,.738,.361)"};
      ${dogtooth ? "if(x<0. && x>-.16)color=mix(color,vec3(.942,.962,.946),smoothstep(.108,.126,abs(y)));" : ""}
    }else{
      float edge=.256+3.8*(y+.005)*(y+.005);
      color*=1.-.58*spot(.0028,abs(x-edge)+max(.0,abs(y)-.068));
      color+=.124*spot(.004,abs(x-edge-.006)+max(.0,abs(y)-.065));
      float jaw=smoothstep(${dogtooth ? ".319,.33" : ".382,.393"},x);
      float lip=y+.009-.129*(x-.449);
      color=mix(color,vec3(.038,.062,.076),jaw*spot(.004,abs(lip)));
      ${dogtooth ? "color+=vec3(.64,.667,.613)*jaw*spot(.0018,abs(lip-.004*abs(fract(x*87.)-.5)));" : ""}
      color=eye(color,(p.xy-vec2(.382,.014))/.018);
    }
  `;
}

// Distinct belly blotch in P. teira, scattered spots and an additional
// tail bar on P. orbicularis. School members vary in tone and spot pattern.
export function plataxColour(round) {
  return `
    vec3 color=mix(vec3(.925,.92,.818),vec3(.414,.471,.5),smoothstep(-.31,.364,y));
    float bar=min(abs(x-.352+.16*y),.72*abs(x-.116+.126*y));
    color*=.24+.76*smoothstep(.034,.074,bar);
    if(skinSection>.5 || x<-.376){
      color*=vec3(.982,.883,.468);
      if(skinSection<1.5){
        float edge=1.-smoothstep(.0013,.0054,z);
        color*=1.-.84*edge;
        if(y<-.3 && x>.02)color*=${round ? ".235" : ".976"};
      }
    }
    ${
      round
        ? `
      color*=1.-.7*spot(.028,abs(x+.346));
      if(x<.01 && x>-.304 && skinSection<.5){
        vec2 uv=p.xy*vec2(13.,14.)+hueShift*2.;
        float seed=hashSpot(floor(uv));
        color*=1.-.79*spot(.092+.037*seed,length(fract(uv)-.5))*step(.879,seed);
      }`
        : `
      color*=1.-.923*spot(.056,length((p.xy-vec2(.158,-.207))*vec2(1.,.82)));
      color*=1.-.79*spot(.025,length((p.xy-vec2(-.024,-.299))*vec2(1.,.58)));`
    }
    color=eye(color,(p.xy-vec2(.354,.018))/.032);
  `;
}

export const butterflyBody = discFish("butterfly", 0.265);

export const angelBody = discFish("angel", 0.261);

export const rabbitBody = discFish("rabbit", 0.195);

export const tangBody = discFish("tang", 0.221);

export const parrotBody = elongatedFish("parrot");

export const gruntBody = elongatedFish("sweetlips");

export const wrasseBody = elongatedFish("wrasse");

// Recorded in the Samaesarn dome and reef survey (Meenapha and
// Mantrachitra, 2023, table 2). These are illustrative size classes.
// The juvenile Dascyllus has a deeper cheek and a much shallower tail fork.
export function damselBody(
  juvenile,
  h = juvenile ? 0.253 : 0.203,
  span = juvenile ? 0.125 : 0.181,
  notch = juvenile ? 0.014 : 0.081,
) {
  return (loft, paired) => {
    loft(
      [
        [-0.327, 0.055, -0.046, 0.021],
        [-0.266, h * 0.399, -h * 0.403, 0.034],
        [-0.169, h * 0.653, -h * 0.69, 0.055],
        [-0.068, h * 0.851, -h * 0.888, 0.074],
        [0.047, h * 0.987, -h * 0.986, 0.088],
        [0.134, h, -h, 0.092],
        [0.223, h * 0.918, -h * 0.919, 0.09],
        [0.318, h * 0.738, -h * 0.759, 0.078],
        [0.389, h * 0.476, -h * 0.512, 0.066],
        [0.44, h * 0.24, -h * 0.318, 0.043],
        [0.47, h * 0.08, -h * 0.197, 0.025],
        [0.488, 0.014, -0.025, 0.016],
        [0.5, 0.01, -0.012, 0.011],
      ],
      "x",
      16,
    );
    tailFin(loft, span, notch);
    loft(
      [
        [h * 0.24, 0.162, -0.29, 0.02],
        [h * 0.49, 0.222, -0.311, 0.016],
        [h * 0.89, 0.209, -0.29, 0.014],
        [h * 1.09, 0.139, -0.263, 0.009],
        [h * 1.13, -0.047, -0.241, 0.006],
        [h * 1.164, -0.129, -0.213, 0.003],
      ],
      "y",
      8,
    );
    loft(
      [
        [-h * 1.077, -0.151, -0.198, 0.004],
        [-h * 0.972, -0.073, -0.231, 0.007],
        [-h * 0.704, 0.007, -0.289, 0.016],
        [-h * 0.206, 0.032, -0.24, 0.018],
      ],
      "y",
      8,
    );
    paired(
      [
        [0.018, 0.196, 0.105, 0.008, -h * 0.845],
        [0.033, 0.13, 0.048, 0.012, -h * 1.01],
        [0.054, 0.012, -0.017, 0.003, -h * 1.13],
      ],
      6,
    );
    pectorals(paired, 0.087, 0.196, 0.22);
  };
}

// Five vertical bars, with the last on the caudal peduncle. Only the
// scissortail has black streaks down the two lobes of the forked tail.
export function sergeantPaint(scissors) {
  return `
  color=mix(vec3(.94,.953,.906),vec3(.451,.633,.703),smoothstep(-.111,.173,y));
  ${scissors ? "" : "color=mix(color,lemon,.91*smoothstep(.031,.158,y)*(1.-smoothstep(.196,.327,x)));"}
  float band=abs(fract((x-.227+.21*y*y+.02*y)*7.74+.5)-.5);
  float end=1.-smoothstep(.265,.302,x);
  color=mix(color,ink,spot(${scissors ? ".129" : ".185"},band)*end*smoothstep(-.194,-.134,y));
  if(x<-.326){
    color=vec3(.637,.754,.782);
    ${scissors ? "color=mix(color,ink,spot(.021,abs(abs(y)-.012+1.025*(x+.327))));" : ""}
  }
  if(skinSection>1.5)color=mix(vec3(.453,.643,.674),ink,spot(.033,length(p.xy-vec2(.189,-.019))));
  color=eye(color,(p.xy-vec2(.341,.061))/.039);
  `;
}

export const sergeantBody = damselBody(false);

// The hind has a projecting lower jaw, the tuskfish has a high sloping
// forehead and blue canines, and the small Halichoeres has a thin snout.
// All three have rounded tails, unlike the deeply forked moon wrasse.
export function roundtailFish(family) {
  const tusk = family === "tusk",
    hind = family === "hind";
  const h = tusk ? 0.17 : hind ? 0.144 : 0.094;
  const w = tusk ? 0.101 : hind ? 0.09 : 0.054;
  const tail = tusk ? 0.117 : hind ? 0.111 : 0.083;
  return (loft, paired) => {
    loft(
      [
        [-0.343, h * 0.355, -h * 0.316, w * 0.26],
        [-0.259, h * 0.488, -h * 0.468, w * 0.456],
        [-0.199, h * 0.66, -h * 0.54, w * 0.62],
        [-0.115, h * 0.814, -h * 0.658, w * 0.796],
        [-0.02, h * 0.932, -h * 0.843, w * 0.942],
        [0.093, h, -h * 0.948, w],
        [0.193, h * 0.97, -h, w * 0.992],
        [0.271, h * 0.863, -h * 0.952, w * 0.917],
        [0.323, h * (tusk ? 0.797 : 0.647), -h * 0.881, w * 0.82],
        [0.388, h * (tusk ? 0.525 : 0.361), -h * 0.76, w * 0.69],
        [0.439, h * (hind ? 0.16 : 0.112), -h * 0.538, w * 0.494],
        [0.474, h * 0.051, -h * 0.398, w * 0.38],
        [0.5, h * (hind ? -0.036 : -0.067), -h * 0.295, w * 0.241],
      ],
      "x",
      16,
    );
    loft(
      [
        [-0.5, tail * 0.215, -tail * 0.206, 0.002],
        [-0.487, tail * 0.732, -tail * 0.72, 0.004],
        [-0.456, tail, -tail, 0.006],
        [-0.405, tail * 0.852, -tail * 0.862, 0.011],
        [-0.321, h * 0.344, -h * 0.33, 0.018],
      ],
      "x",
      8,
    );
    loft(
      [
        [h * 0.31, 0.21, -0.281, 0.022],
        [h * 0.731, 0.24, -0.313, 0.013],
        [h * 0.956, 0.196, -0.279, 0.011],
        [h * 1.068, 0.173, -0.224, 0.009],
        [h * 1.12, 0.136, -0.126, 0.007],
        [h * 1.204, 0.074, 0.02, 0.002],
      ],
      "y",
      8,
    );
    loft(
      [
        [-h * 1.06, -0.139, -0.177, 0.003],
        [-h * 0.996, -0.11, -0.222, 0.007],
        [-h * 0.773, 0.02, -0.28, 0.013],
        [-h * 0.368, 0.081, -0.271, 0.016],
      ],
      "y",
      8,
    );
    pectorals(paired, w, 0.182, tusk ? 0.202 : 0.179);
    paired(
      [
        [0.012, 0.217, 0.145, 0.013, -0.87 * h],
        [0.031, 0.129, 0.056, 0.011, -0.969 * h],
        [0.045, 0.045, 0.016, 0.002, -1.102 * h],
      ],
      6,
    );
    if (tusk) {
      paired(
        [
          [0.014, 0.496, 0.46, 0.009, -0.022],
          [0.026, 0.498, 0.476, 0.008, -0.014],
          [0.031, 0.494, 0.489, 0.002, 0.003],
        ],
        6,
      );
    }
  };
}

// Broad mouths and rounded caudal fins distinguish the groupers. Scale
// the pigment cells separately on the head and along the flanks.
export const hindShape = roundtailFish("hind");

export const hindFace = `
  color*=1.-.6*spot(.004,abs(y-.443*(x-.461)+.022))*smoothstep(.321,.39,x);
  color=eye(color,(p.xy-vec2(.334,.054))/.029);
`;

export const smallWrasse = roundtailFish("wrasse");

import {
  whaleShark,
  leopardShark,
  manta,
  reefFish,
  pectorals,
  tailFin,
  discFish,
  triggerBody,
  boxfishBody,
  wrasseProfile,
  pufferBody,
  elongatedFish,
  pinnateBatfish,
  trevally,
  scadBody,
  runnerBody,
} from "./fish-geometry.js";
import * as THREE from "three";
const { cos, sin, min, max } = Math;
const markings = `
  varying vec3 skinPoint;
  varying float skinSection;
  varying float hueShift;
  float spot(float radius, float d) {
    float edge = max(fwidth(d) * 0.55, 0.00001);
    return 1.0 - smoothstep(radius - edge, radius + edge, d);
  }
  float hashSpot(vec2 cell) {
    vec3 q = fract(vec3(cell.xyx) * vec3(.1031, .1030, .0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float mottling(vec2 uv) {
    vec2 q=floor(uv);
    vec2 t=smoothstep(vec2(0.),vec2(1.),fract(uv));
    return mix(mix(hashSpot(q),hashSpot(q+vec2(1.,0.)),t.x),
      mix(hashSpot(q+vec2(0.,1.)),hashSpot(q+1.),t.x),t.y)-.5;
  }
  vec3 eye(vec3 color, vec2 relative) {
    float d = length(relative);
    color = mix(color, vec3(.04,.09,.1), spot(1.2,d));
    vec3 iris=mix(vec3(.26,.33,.33),vec3(.72,.75,.63),smoothstep(-.95,.75,relative.y));
    color = mix(color, iris, spot(1.01,d));
    color = mix(color, vec3(.01,.026,.035), spot(.71,d));
    return mix(color, vec3(.88,.94,.96), spot(.157,length(relative-vec2(.21,.29))));
  }
`;

const whale = {
  name: "Whale shark",
  build: whaleShark,
  period: 5.5,
  pattern: `
    // Rings of spots on dark skin, interrupted by lighter transverse bars.
    float latitude = atan(y+.005, max(.0001,z));
    vec2 uv = vec2(x*44., latitude*3.7);
    if (skinSection>.5) uv = vec2(x, skinSection>1.5 ? z : y)*48.;
    float grain = mottling(uv*8.)*.072 + mottling(uv*3.)*.078;
    uv += .095 * sin(uv.yx*1.67) + grain;
    float seed = hashSpot(floor(uv));
    vec2 offset = fract(uv)-.5+.34*(vec2(seed,hashSpot(floor(uv)+2.))-.5);
    float dots = spot(.108 + seed*.125, length(offset));
    float bars = spot(.024,abs(fract(uv.x*.24+.057*sin(uv.y*.5))-.5));
    vec3 color = mix(vec3(.17,.26,.28),vec3(.37,.44,.46),.5-.27*sin(latitude));
    color += .177*bars + .043*sin(x*61.+y*18.)*cos(y*107.-z*98.);
    color = mix(color,vec3(.93,.95,.91),(.67+seed*.23)*dots);
    if (skinSection<.5) {
      float belly = smoothstep(-.66,-.21,latitude+.051*sin(97.*x));
      color=mix(vec3(.88,.885,.83),color,belly);
      float gill=(x-.237+2.95*y*y-.025*y)/.021;
      if (gill>-.5 && gill<4.5) {
        float d=fract(gill+.5)-.5;
        float edge=1.-smoothstep(.029,.05,abs(y+.006));
        color*=1.+edge*(.36*sin(d*6.283)-.73*spot(.075,abs(d)));
      }
    }
    color += grain + .081*mottling(uv*.61);
    if (x>.45) color=mix(color,vec3(.047,.057,.066),spot(.0065,abs(y+.007-z*z*.58)+max(0.,.476-x)));
    if (z>.07 && x>.422) color=eye(color,(p.xy-vec2(.448,.008))/.0048);
  `,
};
const leopard = {
  name: "Leopard shark",
  build: leopardShark,
  period: 2.3,
  pattern: `
    float latitude = atan(y+.002,max(.0001,z));
    vec2 uv=vec2(x*38.,latitude*1.96);
    if (skinSection>.5 || x<-.06) uv=vec2(x,skinSection>1.5?z:y)*47.;
    float seed=hashSpot(floor(uv));
    float dots = spot(.12+seed*.17,length(fract(uv)-.5+.42*(vec2(seed,hashSpot(floor(uv)+.5))-.5)));
    vec3 color = vec3(.83,.69,.46)+.05*cos(8.*latitude);
    color=mix(color,vec3(.19,.13,.1),dots);
    if(x>-.08 && skinSection<.5) color=mix(vec3(.92,.9,.8),color,smoothstep(-.04,-.013,y));
    color+=.13*mottling(uv*3.);
    if(x>.44) color*=1.-.89*spot(.002,abs(y+.018)+max(0.,.468-x));
    if(z>.038) color=eye(color,(p.xy-vec2(.438,.01))/.009);
  `,
};
const ray = {
  name: "Oceanic manta ray",
  build: manta,
  period: 3.23,
  pattern: `
    vec3 color = vec3(.08,.14,.18) + .04*cos(z*35.+x*16.);
    float shoulder = length(vec2((x-.085)*9., (z-.131+x*.46)*18.));
    color = mix(color, vec3(.93,.964,.91), (1.-smoothstep(.71,1.09,shoulder))*(1.-smoothstep(.109,.124,x)));
    if(y<0. && x>-.184 && x<.22) {
      vec3 belly=vec3(.94,.954,.9);
      float gill=(x-.067+3.*(z-.072)*(z-.072))/.026;
      if(gill>-.5 && gill<4.5 && z>.028 && z<.116) belly*=1.-.82*spot(.104,abs(fract(gill+.5)-.5));
      if(x<.04 && z<.105) {
        vec2 uv=vec2(x,z)*31.;
        float seed=hashSpot(floor(uv));
        belly*=1.-.83*spot(.16*seed,length(fract(uv)-.5))*step(.49,seed);
      }
      color = mix(color,belly,(1.-smoothstep(-.018,-.001,y-z*.016))*
        (1.-smoothstep(.154,.22,x))*smoothstep(-.184,-.12,x));
    }
    color+=.085*mottling(vec2(x,z)*148.);
    if (x>.217 && z<.079) color*=1.-.9*spot(.019,abs(y+.01)+z*z*2.);
    if (z>.105) color=eye(color,(p.xy-vec2(.207,.011))/.009);
  `,
};
const fusilier = {
  name: "Yellowback fusilier",
  build: reefFish(0.119),
  length: 0.31,
  period: 0.46,
  pattern: `
    vec3 color=mix(vec3(.86,.93,.94),vec3(.107,.48,.76),smoothstep(-.075,.061,y));
    float gold=smoothstep(-.008,.009,y-.038-.116*x);
    color=mix(color,vec3(1.,.81,.12),max(gold,1.-smoothstep(-.326,-.285,x)));
    color+=.22*spot(.007,abs(y-.107*x));
    color=eye(color,(p.xy-vec2(.337,.022))/.032);
  `,
};
const scissortail = {
  name: "Scissortail fusilier",
  build: reefFish(0.112),
  length: 0.265,
  period: 0.49,
  pattern: `
    vec3 color=mix(vec3(.81,.94,.99),vec3(.054,.35,.62),smoothstep(-.038,.061,y));
    float stripe=abs(y-.096*x-.026);
    color=mix(color,vec3(1.,.819,.149),spot(.019,stripe));
    if(x<-.33) color*=1.-.78*spot(.019,abs(abs(y)+.99*(x+.324)));
    if(length(p.xy-vec2(.207,-.016))<.016) color*=.18;
    color=eye(color,(p.xy-vec2(.339,.018))/.034);
  `,
};
const yellowtail = {
  name: "Yellowtail fusilier",
  build: reefFish(0.136),
  length: 0.347,
  period: 0.54,
  pattern: `
    vec3 color=mix(vec3(1.,.74,.69),vec3(.226,.54,.743),smoothstep(-.084,.031,y));
    float gold=smoothstep(-.014,.021,y-.056-.178*x);
    color=mix(color,vec3(1.,.826,.12),max(gold,1.-smoothstep(-.31,-.255,x)));
    color+=.087*spot(.008,abs(y-.11*x));
    color=eye(color,(p.xy-vec2(.332,.026))/.033);
  `,
};
// Pterocaesio chrysozona. The black is confined to the tail tips,
// unlike the shafts on the scissortail fusilier.
const yellowband = {
  name: "Yellowband fusilier",
  build: reefFish(0.105),
  length: 0.203,
  period: 0.357,
  pattern: `
    vec3 color=mix(vec3(.97,.845,.81),vec3(.195,.562,.736),smoothstep(-.062,.073,y));
    float band=y-.008-x*.052+.025*x*x;
    color=mix(color,vec3(1.,.79,.065),spot(.021,abs(band))*smoothstep(-.355,-.31,x));
    color+=.109*spot(.004,abs(band-.026));
    if(x<-.34) color=mix(vec3(.693,.797,.842),vec3(.051,.073,.102),smoothstep(.094,.127,abs(y)));
    color=eye(color,(p.xy-vec2(.338,.018))/.035);
  `,
};
const runner = {
  name: "Rainbow runner",
  build: runnerBody,
  length: 0.71,
  period: 0.617,
  pattern: `
    vec3 color=mix(vec3(.89,.923,.916),vec3(.04,.287,.318),smoothstep(-.062,.053,y));
    float line=y-.028*x-.004;
    float spread=.012+.008*smoothstep(-.31,.01,x);
    color=mix(color,vec3(.835,.806,.249),spot(spread,abs(line)));
    color=mix(color,vec3(.23,.727,.951),spot(.0063,abs(abs(line)-spread)));
    if(x<-.326) color=mix(vec3(.826,.763,.301),vec3(.3,.446,.259),smoothstep(.08,.144,abs(y)));
    if(x<-.185 && abs(y)>.041)color=vec3(.658,.71,.366);
    color=eye(color,(p.xy-vec2(.355,.017))/.021);
  `,
};
const glassfish = {
  name: "Glassfish",
  build: reefFish(0.099, true),
  length: 0.107,
  period: 0.276,
  pattern: `
    vec3 color=mix(vec3(.89,.947,.931),vec3(.39,.63,.69),smoothstep(-.052,.067,y));
    color+=.24*spot(.022,abs(y+.008));
    color=eye(color,(p.xy-vec2(.327,.027))/.047);
  `,
};
// Selaroides leptolepis. The gold line touches the top of the eye, and
// there is a dark patch on the edge of the gill cover.
const scad = {
  name: "Yellowstripe scad",
  length: 0.154,
  period: 0.326,
  build: scadBody,
  pattern: `
    float line=y-.023-.059*x;
    vec3 color=mix(vec3(.911,.968,.996),vec3(.101,.379,.567),smoothstep(-.026,.092,y));
    color+=.096*spot(.026,abs(y+.023));
    vec3 gold=vec3(1.,.867,.169);
    color=mix(color,gold,spot(.0175,abs(line)));
    if(x<-.33)color=mix(color,gold,.75);
    color=mix(color,vec3(.027,.055,.068),spot(.018,length(p.xy-vec2(.226,.017))));
    color=eye(color,(p.xy-vec2(.34,.019))/.035);
  `,
};
const chromis = {
  name: "Blue-green chromis",
  build: reefFish(0.166),
  length: 0.089,
  period: 0.303,
  pattern: `
    vec3 color=mix(vec3(.52,.951,.89),vec3(.037,.49,.66),smoothstep(-.11,.14,y));
    if(x<-.26) color+=vec3(.26,.09,.018);
    color=eye(color,(p.xy-vec2(.328,.018))/.047);
  `,
};
const snapper = {
  name: "Bluestripe snapper",
  build: reefFish(0.156),
  length: 0.27,
  period: 0.58,
  pattern: `
    vec3 color=mix(vec3(.98,.94,.76),vec3(1.,.69,.04),smoothstep(-.13,-.049,y));
    float bands=(y+.19*x*x-.04*x+.015)/max(.005,.04-.18*x*x);
    if(x>-.259 && x<.284 && y<.14 && bands>-.5 && bands<3.5)
      color=mix(color,vec3(.15,.68,.97),spot(.175,abs(fract(bands+.5)-.5)));
    color=eye(color,(p.xy-vec2(.342,.038))/.043);
  `,
};

// Lutjanus lutjanus, the schooling bigeye or golden-striped snapper.
// The broad eye stripe is continuous, with oblique lines above it and
// near-horizontal gold lines below. Clear pectorals, bright yellow tail.
const bigeyeSnapper = {
  name: "Bigeye snapper",
  length: 0.224,
  period: 0.48,
  build: reefFish(0.138),
  pattern: `
    float lat=y-.048*x-.018;
    float lines=abs(fract((lat+max(0.,lat)*x*.67)*40.)-.5);
    vec3 color=mix(vec3(.978,.949,.791),vec3(.573,.658,.582),smoothstep(-.081,.115,y));
    vec3 gold=vec3(.992,.739,.055);
    float stripe=spot(.026,abs(lat));
    if(x<.294)color=mix(color,gold,.62*spot(.131,lines));
    color=mix(color,gold,stripe);
    if(x<-.324 || (skinSection>.5 && skinSection<1.5))color=gold;
    if(skinSection>1.5)color=vec3(.788,.784,.613);
    color=eye(color,(p.xy-vec2(.339,.033))/.049);
  `,
};
const barracuda = {
  name: "Chevron barracuda",
  build: reefFish(0.066, true),
  length: 0.78,
  period: 1.04,
  pattern: `
    vec3 color=mix(vec3(.88,.97,1.),vec3(.129,.28,.34),smoothstep(-.029,.056,y));
    float band=fract((x-abs(y)*.72)*27.);
    if (x<.29 && x>-.28) color*=1.-.48*spot(.18,abs(band-.5))*smoothstep(-.036,.026,y);
    if (x<-.344) color*=.44;
    if(x>.36) color*=1.-.77*spot(.0027,abs(y+.02-.062*(x-.36)));
    color=eye(color,(p.xy-vec2(.355,.009))/.017);
  `,
};
const yellowBarracuda = {
  name: "Yellowtail barracuda",
  build: reefFish(0.062, true),
  length: 0.448,
  period: 0.73,
  pattern: `
    vec3 color=mix(vec3(.94,.952,.937),vec3(.15,.37,.47),smoothstep(-.014,.046,y));
    color*=1.-.46*spot(.007,abs(y-.018*x));
    if(x<-.306) color=vec3(.94,.81,.18);
    color=eye(color,(p.xy-vec2(.356,.012))/.021);
  `,
};
const jack = {
  name: "Bigeye trevally",
  build: trevally,
  length: 0.54,
  period: 0.76,
  pattern: `
    vec3 color=mix(vec3(.78,.84,.851),vec3(.109,.278,.32),smoothstep(-.04,.14,y));
    float flank=y-.058*smoothstep(-.12,.16,x);
    color+=.08*spot(.005,abs(flank));
    if(skinSection>.5) color*=vec3(.43,.43,.37);
    if(x>.215) color*=1.-.42*spot(.004,abs(x-.258-1.94*y*y));
    if(length(p.xy-vec2(.26,.066))<.008) color*=.14;
    color=eye(color,(p.xy-vec2(.363,.023))/.028);
  `,
};
const spottedTrevally = {
  name: "Yellowspotted trevally",
  build: trevally,
  length: 0.72,
  period: 1.06,
  pattern: `
    vec3 color=mix(vec3(.94,.944,.921),vec3(.041,.37,.42),smoothstep(-.078,.14,y));
    vec2 uv=p.xy*26.;
    float seed=hashSpot(floor(uv));
    float dotRadius=length(fract(uv)-.5+.54*(vec2(seed,hashSpot(floor(uv)+1.))-.5));
    if(skinSection>.5) color*=vec3(.7,.65,.234);
    else if(x<.244 && y>-.071 && seed>.42)color=mix(color,vec3(1.,.692,.021),spot(.16,dotRadius));
    if(x>.214)color*=1.-.43*spot(.004,abs(x-.25-1.97*y*y));
    color=eye(color,(p.xy-vec2(.36,.022))/.022);
  `,
};
const giantTrevally = {
  name: "Giant trevally",
  build: (loft, paired) => trevally(loft, paired, true),
  length: 1.01,
  period: 1.29,
  pattern: `
    vec3 color=mix(vec3(.86,.91,.896),vec3(.183,.249,.253),smoothstep(-.154,.173,y));
    float line=y-.048*smoothstep(-.158,.111,x);
    color+=.12*spot(.003,abs(line));
    if (skinSection>.5) color*=.52;
    if (x>.228) color*=1.-.44*spot(.003,abs(x-.253-1.9*y*y));
    if(x>.394) color*=1.-.84*spot(.006,abs(y+.076-.362*(x-.394)));
    color=eye(color,(p.xy-vec2(.367,.026))/.023);
  `,
};
const grouper = {
  name: "Brown-marbled grouper",
  build: reefFish(0.174, false, true, true),
  length: 1.12,
  period: 1.57,
  pattern: `
    vec3 color=mix(vec3(.84,.81,.69),vec3(.54,.48,.31),smoothstep(-.15,.13,y));
    float patches=mottling(p.xy*11.)*.45+mottling(p.xy*41.)*.11;
    color+=patches;
    vec2 tile=p.xy*43.;
    vec2 dotOffset=fract(tile)-.5+.42*(vec2(hashSpot(floor(tile)),hashSpot(floor(tile)+1.))-.5);
    color*=1.-.53*spot(.18+patches,length(dotOffset));
    if(x>.34) color*=1.-.87*spot(.007,abs(y+.056-.246*(x-.34)));
    color=eye(color,(p.xy-vec2(.365,.051))/.033);
  `,
};
const batfish = {
  name: "Pinnate batfish",
  build: pinnateBatfish,
  length: 0.398,
  period: 1.15,
  pattern: `
    vec3 color=mix(vec3(.86,.87,.835),vec3(.43,.49,.533),smoothstep(-.21,.39,y));
    if (skinSection>.5 || x<-.36) color*=vec3(.94,.81,.38);
    float bands=min(abs(x-.332+.272*y),abs(x-.097+.081*y)*.7);
    color*=.15+.85*smoothstep(.039,.074,bands);
    color=eye(color,(p.xy-vec2(.348,-.005))/.033);
  `,
};
const anemonefish = {
  name: "Pink anemonefish",
  build: reefFish(0.19, false, true),
  length: 0.093,
  period: 0.31,
  pattern: `
    vec3 color=mix(vec3(1.,.47,.23),vec3(1.,.63,.45),smoothstep(-.107,.093,y));
    if(skinSection>.5 || x<-.36)color=mix(color,vec3(1.,.91,.87),.74);
    if(abs(x-.197+.5*y*y)<.032 || (y>.05 && z<.023)) color=vec3(1.,.985,.95);
    color=eye(color,(p.xy-vec2(.347,.032))/.044);
  `,
};
const remora = {
  name: "Remora",
  build: reefFish(0.067, true),
  period: 1.34,
  pattern: `
    vec3 color=mix(vec3(.51,.58,.61),vec3(.34,.4,.43),smoothstep(-.048,.051,y));
    color*=1.-.64*spot(.015,abs(y-.004));
    color+=.34*spot(.005,abs(abs(y-.005)-.022));
    color=eye(color,(p.xy-vec2(.368,.005))/.014);
  `,
};
const butterfly = {
  name: "Threadfin butterflyfish",
  build: reefFish(0.277, false, true),
  length: 0.21,
  period: 0.43,
  pattern: `
    vec3 color=vec3(.98,1.,.92);
    color*=.76+.24*cos((x+abs(y)*.94)*139.);
    color=mix(vec3(1.,.79,.081),color,smoothstep(-.09,.014,x-.51*y));
    if(abs(x-.32+.28*y)<.05 || length(p.xy-vec2(-.147,.217))<.051) color=vec3(.05,.1,.14);
    if(x<-.341) color=mix(color,vec3(1.),1.-smoothstep(-.495,-.455,x));
    color=eye(color,(p.xy-vec2(.313,.054))/.038);
  `,
};

// Butterflyfish pairs stay close to cover. The schooling zoster feeds in
// open water, whereas the long-snouted copperband probes crevices.
// Each resident supplies one branch of a shared shader program. The pigment
// field is evaluated before the surface detail and follows the flexing skin.
const residents = [];
const butterflyBody = discFish("butterfly", 0.265);
const angelBody = discFish("angel", 0.261);
const rabbitBody = discFish("rabbit", 0.195);
const tangBody = discFish("tang", 0.221);
const parrotBody = elongatedFish("parrot");
const gruntBody = elongatedFish("sweetlips");
const wrasseBody = elongatedFish("wrasse");

function resident(name, build, length, count, paint, graze = false) {
  const fish = {
    name,
    build,
    length,
    count,
    paint,
    graze,
    style: residents.length,
    period: 0.31 + length * 0.96,
  };
  residents.push(fish);
  return fish;
}

const banner = resident(
  "Longfin bannerfish",
  discFish("banner", 0.303),
  0.209,
  6,
  `
  float bars=x-.39*y;
  color=mix(ivory,ink,max(spot(.071,abs(bars-.184)),spot(.084,abs(bars+.142))));
  if(x<-.327 || skinSection>1.5 || (y>.071 && bars<-.221))color=lemon;
  if(x>.385 || (x>.22-.095*y && y>.081-.248*x))color=ink;
  if(y>.307)color=ivory;
  color=eye(color,(p.xy-vec2(.281,.069))/.033);
`,
);
const copper = resident(
  "Copperband butterflyfish",
  discFish("copper", 0.253),
  0.171,
  2,
  `
  float q=x+y*(.107-.29*x);
  float d=min(min(abs(q-.271)-.032,abs(q-.145)-.041),
    min(abs(q+.011)-.051,abs(q+.203)-.087));
  color=mix(ivory,vec3(.171,.111,.083),spot(.009,d));
  color=mix(color,mix(vec3(.84,.35,.038),lemon,smoothstep(-.23,.13,y)),spot(.001,d));
  float ocellus=length((p.xy-vec2(-.178,.188))*vec2(.96,1.14));
  color=mix(color,ivory,spot(.069,ocellus));
  color=mix(color,ink,spot(.055,ocellus));
  if(x<-.3)color=mix(ink,ivory,1.-smoothstep(-.381,-.346,x));
  color=eye(color,(p.xy-vec2(.263,.06))/.033);
`,
  true,
);
const hongKong = resident(
  "Wiebel’s butterflyfish",
  butterflyBody,
  0.148,
  7,
  `
  color=mix(vec3(1.,.684,.057),ivory,smoothstep(-.06,.354,x));
  float stroke=abs(fract((x-y*.83)*15.)-.5);
  if(x<.179 && x>-.243)color*=1.-.39*spot(.142,stroke);
  if(x>.238-.143*y)color=ink;
  if(x<-.286)color=mix(vec3(.95,.396,.061),ivory,1.-smoothstep(-.472,-.446,x));
  color=eye(color,(p.xy-vec2(.306,.061))/.037);
`,
);
const lined = resident(
  "Lined butterflyfish",
  butterflyBody,
  0.239,
  2,
  `
  color=mix(ivory,ink,spot(.086,abs(fract((x+.017*y)*22.)-.5)));
  float rear=x-.68*y-.97*y*y;
  if(rear<-.155)color=ink;
  if(rear<-.256 || x<-.323 || skinSection>.5)color=lemon;
  if(x>.183)color=mix(ivory,ink,spot(.074,abs(x-.309+.067*y)));
  color=mix(color,ivory,spot(.027,length(p.xy-vec2(.295,.158))));
  color=eye(color,(p.xy-vec2(.302,.068))/.036);
`,
);
const eightband = resident(
  "Eight-banded butterflyfish",
  butterflyBody,
  0.111,
  2,
  `
  color=mix(vec3(.984,.878,.331),ivory,smoothstep(-.11,.28,x));
  float band=abs(fract((x-.302+.064*y)*10.86+.5)-.5);
  if(x<.381 && x>-.374)color=mix(color,ink,spot(.148,band));
  if(x<-.374)color=mix(lemon,ivory,step(-.45,x));
  color=eye(color,(p.xy-vec2(.302,.068))/.033);
`,
  true,
);
const andaman = resident(
  "Andaman butterflyfish",
  butterflyBody,
  0.135,
  2,
  `
  float mask=abs(x-.316+.086*y);
  color=vec3(1.,.794,.054)*(.94+.06*cos(134.*(x-.15*y)));
  color=mix(color,azure,spot(.064,mask));
  color=mix(color,ink,spot(.049,mask));
  color=mix(color,ink,spot(.061,length(p.xy+vec2(.306,0.))));
  if(x<-.457)color=ivory;
  color=eye(color,(p.xy-vec2(.304,.066))/.037);
`,
  true,
);
const collar = resident(
  "White-collar butterflyfish",
  butterflyBody,
  0.158,
  7,
  `
  color=mix(vec3(.176,.147,.133),vec3(.928,.762,.413),freckles(p.xy*32.,.285)*.86);
  if(x>.151-.091*y)color=ivory;
  if(x>.242-.091*y)color=ink;
  if(x>.361-.081*y)color=ivory;
  if(x>.402)color=ink;
  if(x<-.258)color=ink;
  if(x<-.316)color=vec3(.882,.193,.104);
  if(x<-.452)color=ivory;
  color=eye(color,(p.xy-vec2(.302,.068))/.036);
`,
);
const pyramid = resident(
  "Black pyramid butterflyfish",
  butterflyBody,
  0.146,
  29,
  `
  color=mix(ink,ivory,spot(.133,abs(x-.021)+.228*y));
  if(y>.21+.88*x*x)color=lemon;
  if(x<-.33)color=ivory;
  color=eye(color,(p.xy-vec2(.302,.068))/.035);
`,
);

// Large Pomacanthus show swept dorsal tips and a bright rim on the gill cover.
const blueRing = resident(
  "Blue-ringed angelfish",
  angelBody,
  0.343,
  2,
  `
  color=mix(vec3(.758,.481,.151),vec3(.42,.218,.089),smoothstep(-.2,.22,y));
  float q=y-.756*(x-.213)*(x-.213)+.095;
  float arc=abs(fract(q*16.4)-.5);
  float mask=(1.-smoothstep(.145,.225,x))*(1.-smoothstep(.067,.166,q));
  color=mix(color,azure,spot(.129,arc)*mask);
  float ring=abs(length(p.xy-vec2(.136,.148))-.037);
  color=mix(color,azure,spot(.008,ring));
  color=mix(color,azure,spot(.012,abs(abs(y-.173*x+.052)-.063))*smoothstep(.141,.212,x));
  if(x<-.326 && abs(y)<.137)color=ivory;
  if(skinSection>1.5)color=vec3(.362,.259,.146);
  color=eye(color,(p.xy-vec2(.322,.064))/.032);
`,
);
const emperor = resident(
  "Emperor angelfish",
  angelBody,
  0.319,
  1,
  `
  float line=abs(fract((y+.178*x-.432*x*x)*21.)-.5);
  color=mix(vec3(.034,.226,.617),lemon,spot(.186,line));
  if(x<-.324 && abs(y)<.127)color=lemon;
  float operculum=abs(x-.168+.34*y);
  float edge=length(vec2(operculum,y*.572));
  if(edge<.094)color=azure;
  if(edge<.083)color=ink;
  if(x>.255-.26*y){
    color=ivory;
    float mask=abs(y+.429*x-.202);
    color=mix(color,azure,spot(.076,mask));
    color=mix(color,ink,spot(.058,mask));
    if(y>.239-.292*x)color=lemon;
  }
  if(skinSection>1.5)color=ink;
  color=eye(color,(p.xy-vec2(.318,.071))/.031);
`,
);
const blacktail = resident(
  "Blacktail angelfish",
  angelBody,
  0.214,
  2,
  `
  color=mix(ivory,vec3(.557,.606,.666),smoothstep(-.156,.12,y));
  if(x<.231)color=mix(color,vec3(.886,.49,.119),spot(.129,abs(fract((x-.184*y)*19.)-.5)));
  if(x<-.295 || y>.269+.55*x)color=ink;
  color=mix(color,vec3(.463,.532,.648),smoothstep(.159,.291,x-.08*y));
  color=mix(color,lemon,spot(.05,length(p.xy-vec2(.318,.065))));
  color=eye(color,(p.xy-vec2(.318,.065))/.033);
`,
);

// Distinctive mosaic-like scales, high-set eyes and contrasting fin edges.
const titan = resident(
  "Titan triggerfish",
  triggerBody,
  0.536,
  1,
  `
  float tile=freckles(p.xy*vec2(24.,33.),.432);
  color=mix(vec3(.265,.303,.162),vec3(.679,.642,.303),tile);
  if(x>.175-.262*y)color=vec3(.643,.696,.474);
  if(x<-.253 || (x>.294 && y<-.046))color=ivory;
  if(x>.198 && abs(y+.47*x-.221)<.029)color=ink;
  if(length((p.xy-vec2(.393,.011))*vec2(.26,1.))<.024)color=ink;
  if(x<-.337 || skinSection>.5){
    color=vec3(.883,.626,.184);
    if(x<-.444 || abs(y)>.219 || z>.154)color=ink;
  }
  color=mix(color,ink,spot(.059,length(p.xy-vec2(.202,.111))));
  color=eye(color,(p.xy-vec2(.202,.111))/.027);
`,
  true,
);
const amberTrigger = resident(
  "Yellowmargin triggerfish",
  triggerBody,
  0.393,
  2,
  `
  color=mix(vec3(.687,.693,.463),vec3(.85,.578,.416),smoothstep(.159,.421,x));
  if(x<.23)color*=.72+.28*freckles(p.xy*vec2(26.,39.),.451);
  if(x<-.346 || skinSection>.5)color=vec3(.42,.466,.281);
  if(x<-.461 || abs(y)>.236 || z>.158)color=lemon;
  color=eye(color,(p.xy-vec2(.202,.111))/.028);
`,
  true,
);
const orangeTrigger = resident(
  "Orange-lined triggerfish",
  triggerBody,
  0.206,
  1,
  `
  vec3 orange=vec3(.972,.479,.088);
  float curve=x+.679*y+.54*y*y;
  float line=abs(fract(curve*18.)-.5);
  if(x>.2)line=abs(fract((y+.24*x)*32.)-.5);
  color=mix(vec3(.139,.386,.235),orange,spot(.119,line));
  if(x<-.34 || skinSection>.5)color=vec3(.858,.624,.136);
  color=mix(color,ink,spot(.07,length(p.xy+vec2(.259,0.))));
  color=eye(color,(p.xy-vec2(.202,.111))/.031);
`,
);

// The terminal-phase parrotfish show large coloured plates, paired cheek
// markings and a fused, pale beak. Moon wrasse have a deeply forked tail.
const bluebar = resident(
  "Bluebarred parrotfish",
  parrotBody,
  0.385,
  4,
  `
  vec3 seaGreen=vec3(.084,.641,.601);
  color=mix(vec3(.965,.728,.349),seaGreen,smoothstep(-.047,.092,y));
  color=mix(color,seaGreen,freckles(p.xy*vec2(32.,24.),.336)*(1.-smoothstep(.151,.274,x)));
  color=mix(color,seaGreen,spot(.012,abs(abs(y+.242*x-.098)-.049))*smoothstep(.182,.244,x));
  if(x<-.331 || skinSection>.5)color=abs(y)>.144 || x<-.402?seaGreen:vec3(.95,.529,.231);
  if(x>.471)color=ivory;
  color=eye(color,(p.xy-vec2(.323,.045))/.025);
`,
  true,
);
const redlip = resident(
  "Redlip parrotfish",
  parrotBody,
  0.423,
  3,
  `
  color=mix(vec3(.14,.726,.493),vec3(.059,.316,.327),smoothstep(-.164,.148,x));
  if(x<.214)color+=vec3(.162,.084,.023)*freckles(p.xy*24.,.432);
  color=mix(color,vec3(.071,.798,.679),spot(.011,abs(abs(y+.17*x-.027)-.032))*smoothstep(.189,.265,x));
  if(x<-.326 || skinSection>.5)color=mix(azure,vec3(.189,.752,.449),.5+.5*sin(286.*x));
  if(x>.445)color=vec3(.918,.316,.291);
  if(x>.483)color=ivory;
  color=eye(color,(p.xy-vec2(.323,.045))/.025);
`,
  true,
);
const moon = resident(
  "Moon wrasse",
  wrasseBody,
  0.219,
  3,
  `
  vec3 rose=vec3(.859,.233,.462);
  color=mix(vec3(.087,.641,.352),vec3(.088,.544,.71),smoothstep(.136,.331,x));
  if(x>.217){
    float line=abs(fract((y+.201*x+.016*sin(39.*x))*24.)-.5);
    color=mix(color,rose,spot(.156,line));
  }
  if(x<-.311)color=mix(azure,lemon,spot(.063,abs(y)));
  if(skinSection>1.5)color=mix(azure,rose,spot(.046,abs(x-.072)));
  color=eye(color,(p.xy-vec2(.326,.038))/.026);
`,
);

// Rabbitfish graze in pairs or travelling shoals. Sweetlips shelter by
// ledges in the daytime and have disproportionately fleshy jaws.
const doubleBar = resident(
  "Double-barred rabbitfish",
  rabbitBody,
  0.238,
  2,
  `
  color=mix(ivory,lemon,smoothstep(-.043,.204,y));
  color=mix(color,azure,.53*freckles(p.xy*41.,.232));
  float bar=x-.51*y;
  color=mix(color,ink,spot(.036,abs(abs(bar-.161)-.109))*smoothstep(-.118,-.015,y));
  if(x<-.31)color=lemon;
  color=eye(color,(p.xy-vec2(.301,.049))/.032);
`,
  true,
);
const java = resident(
  "Java rabbitfish",
  rabbitBody,
  0.259,
  17,
  `
  color=mix(vec3(.647,.698,.641),vec3(.267,.363,.346),smoothstep(-.143,.109,y));
  float stripe=spot(.202,abs(fract((y+.013*sin(12.*x))*43.)-.5));
  color=mix(color,ivory,mix(stripe,freckles(p.xy*49.,.296),smoothstep(-.08,.017,y))*.911);
  if(x<-.322 || skinSection>.5)color=vec3(.398,.373,.213);
  color=eye(color,(p.xy-vec2(.301,.049))/.032);
`,
  true,
);
const dusky = resident(
  "Dusky rabbitfish",
  rabbitBody,
  0.162,
  9,
  `
  color=mix(vec3(.641,.679,.666),vec3(.312,.371,.243),smoothstep(-.087,.121,y));
  color+=freckles(p.xy*43.,.18)*vec3(.189,.271,.223);
  color*=.92+.19*mottling(p.xy*14.);
  if(x<-.336 || skinSection>.5)color=vec3(.47,.488,.327);
  color=eye(color,(p.xy-vec2(.301,.049))/.032);
`,
  true,
);
const oriental = resident(
  "Oriental sweetlips",
  gruntBody,
  0.326,
  3,
  `
  float q=y-.035*sin(9.*x)-.034*x;
  color=mix(ivory,ink,spot(.183+.297*y,abs(fract(q*15.)-.5)));
  color=mix(color,lemon,smoothstep(.307,.485,x));
  if(x<-.32 || skinSection>.5)color=mix(lemon,ink,freckles(p.xy*27.,.285));
  if(skinSection>1.5)color=lemon;
  color=eye(color,(p.xy-vec2(.321,.058))/.029);
`,
);
const harlequin = resident(
  "Harlequin sweetlips",
  gruntBody,
  0.358,
  1,
  `
  float dots=freckles(p.xy*vec2(20.,22.),.316);
  color=mix(vec3(.931,.883,.672),vec3(.239,.139,.105),dots*smoothstep(-.142,-.059,y));
  if(x<-.32 || skinSection>.5)color=mix(vec3(.896,.777,.483),ink,dots);
  color=eye(color,(p.xy-vec2(.321,.058))/.029);
`,
);
const powder = resident(
  "Powderblue surgeonfish",
  tangBody,
  0.21,
  8,
  `
  color=mix(vec3(.431,.697,.889),vec3(.136,.452,.799),smoothstep(-.155,.093,y));
  if(x>.22+.353*y+2.*y*y)color=ivory;
  if(x>.211-.15*y+1.8*y*y && y>-.093+.252*(x-.306))color=ink;
  if(x<-.331)color=mix(ivory,ink,spot(.026,abs(x+.462+.728*y*y)));
  if(skinSection>.5)color=y>.05?lemon:ivory;
  if(length(vec2((x+.303)*.68,y))<.054)color=lemon;
  color=eye(color,(p.xy-vec2(.31,.051))/.034);
`,
  true,
);
const surgeon = resident(
  "Lined surgeonfish",
  tangBody,
  0.277,
  3,
  `
  float q=y-.024*sin(x*7.)-.018*cos(y*17.);
  float band=abs(fract(18.*q)-.5);
  color=mix(lemon,ink,spot(.356,band));
  color=mix(color,vec3(.218,.719,.981),spot(.227,band));
  color=mix(ivory,color,smoothstep(-.126,-.087,q));
  if(x<-.33 || skinSection>.5)color=mix(ink,azure,spot(.111,band));
  color=eye(color,(p.xy-vec2(.31,.051))/.032);
`,
  true,
);

const puffer = resident(
  "White-spotted puffer",
  pufferBody,
  0.307,
  1,
  `
  color=mix(vec3(.259,.281,.155),ivory,freckles(p.xy*29.,.197));
  float belly=1.-smoothstep(-.085,-.057,y-.064*x*x);
  color=mix(color,mix(ivory,ink,spot(.126,abs(fract((x-y*y*3.7)*18.)-.5))),belly);
  float gill=length(p.xy-vec2(.181,-.011));
  if(gill<.079)color=mix(ink,ivory,spot(.006,abs(gill-.062)));
  if(skinSection>.5)color=vec3(.662,.61,.369);
  color=mix(color,ink,smoothstep(.371,.449,x-y*y));
  if(x>.466)color=ivory;
  color=eye(color,(p.xy-vec2(.325,.065))/.042);
`,
);

// Recorded in the Samaesarn dome and reef survey (Meenapha and
// Mantrachitra, 2023, table 2). These are illustrative size classes.
// The juvenile Dascyllus has a deeper cheek and a much shallower tail fork.
function damselBody(juvenile) {
  const h = juvenile ? 0.253 : 0.203;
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
    tailFin(loft, juvenile ? 0.125 : 0.181, juvenile ? 0.014 : 0.081);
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
function sergeantPaint(scissors) {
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
const sergeantBody = damselBody(false);
const indoSergeant = resident(
  "Indo-Pacific sergeant",
  sergeantBody,
  0.143,
  13,
  sergeantPaint(false),
);
const scissorSergeant = resident(
  "Scissortail sergeant",
  sergeantBody,
  0.124,
  18,
  sergeantPaint(true),
);
const threeSpot = resident(
  "Threespot dascyllus",
  damselBody(true),
  0.067,
  7,
  `
  color=mix(ink,vec3(.157,.198,.262),freckles(p.xy*vec2(29.,24.),.396));
  if(skinSection>.5 || x<-.327)color=ink;
  float shoulder=length((p.xy-vec2(.064,.148))*vec2(.984,1.13));
  float crown=length((p.xz-vec2(.323,0.))*vec2(.863,1.1));
  float bib=min(shoulder,crown+.56*max(0.,.12-y));
  color=mix(color,vec3(.739,.861,.997),spot(.056,bib));
  color=mix(color,ivory,spot(.046,bib));
  color=eye(color,(p.xy-vec2(.349,.062))/.052);
`,
);

// The hind has a projecting lower jaw, the tuskfish has a high sloping
// forehead and blue canines, and the small Halichoeres has a thin snout.
// All three have rounded tails, unlike the deeply forked moon wrasse.
function roundtailFish(family) {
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
const blackspotTusk = resident(
  "Blackspot tuskfish",
  roundtailFish("tusk"),
  0.424,
  1,
  `
  vec3 lagoon=vec3(.077,.641,.864);
  color=mix(vec3(.836,.795,.432),vec3(.157,.417,.344),smoothstep(-.112,.157,y));
  vec2 row=vec2(x+.215*y,y+.042*x*x)*vec2(24.,39.);
  color=mix(color,lagoon,.78*freckles(row,.239));
  if(x>.191){
    float cheek=abs(fract((y-.313*x+.13*sin(x*5.))*28.)-.5);
    color=mix(color,lagoon,spot(.106,cheek));
  }
  if(x<-.345 || skinSection>.5)color=mix(vec3(.32,.457,.231),lagoon,freckles(p.xy*32.,.25));
  color=mix(color,ink,spot(.032,length(p.xy-vec2(-.115,.128))));
  if(x>.475 && z>.024)color=lagoon;
  color=eye(color,(p.xy-vec2(.316,.066))/.027);
`,
);
const bluelinedHind = resident(
  "Bluelined hind",
  roundtailFish("hind"),
  0.227,
  1,
  `
  vec3 streak=vec3(.151,.654,.995);
  color=mix(vec3(.539,.246,.123),vec3(.301,.139,.104),smoothstep(-.117,.14,y));
  float relief=mottling(p.xy*vec2(9.,33.));
  float line=abs(fract((y+.022*x+.09*x*x+.013*relief)*33.)-.5);
  float pigment=mix(spot(.106,line),freckles(p.xy*41.,.204),smoothstep(.075,.268,x));
  if(skinSection>.5 || x<-.342)pigment=freckles(p.xy*33.,.191);
  color=mix(color+.092*relief,streak,pigment);
  color*=1.-.69*spot(.005,abs(y-.427*(x-.475)+.021))*smoothstep(.32,.38,x);
  color=mix(color,vec3(.865,.342,.116),spot(.036,length(p.xy-vec2(.334,.054))));
  color=eye(color,(p.xy-vec2(.334,.054))/.029);
`,
);
const tailspotWrasse = resident(
  "Tailspot wrasse",
  roundtailFish("wrasse"),
  0.108,
  3,
  `
  vec3 jade=vec3(.082,.683,.632),salmon=vec3(.879,.373,.225);
  float row=y+.045*x*x+.006*sin(21.*x);
  float bands=abs(fract(row*36.+.24)-.5);
  color=mix(jade,salmon,spot(.189,bands));
  if(x>.182)color=mix(jade,salmon,spot(.17,abs(fract((row+.031*sin(x*17.))*34.)-.5)));
  if(x<-.341 || skinSection>.5)color=mix(jade,salmon,spot(.147,abs(fract((x+y*y*2.)*29.)-.5)));
  color=mix(color,ink,spot(.023,length(p.xy-vec2(-.294,.014))));
  color=eye(color,(p.xy-vec2(.314,.028))/.024);
`,
);

// Regional candidates and their image references are listed in docs/fish.md.
// The centimetre scale is the nominal fork-to-snout silhouette. A local
// rarity flag limits the number of groups, independent of group size.
function regional(
  name,
  build,
  cm,
  count,
  sites,
  paint,
  motion,
  scarce = false,
) {
  const fish = resident(name, build, cm / 100, count, paint);
  Object.assign(fish, { sites, motion, scarce });
}

// Strong dorsal and anal strokes propel these fish. In Odonus the upper
// and lower tail lobes extend well past the concave central margin.
const redtoothBody = (loft, paired) => triggerBody(loft, paired, 0.228);
const indianBody = (loft, paired) => triggerBody(loft, paired, 0.164);
regional(
  "Clown triggerfish",
  triggerBody,
  31,
  1,
  [2, 24, 26],
  `
  color=ink;
  if(y<.017+.37*x*x && x<.27 && x>-.269){
    vec2 dotUV=(p.xy+vec2(.021,.047))*vec2(8.36,8.68);
    color=mix(ink,ivory,freckles(dotUV,.395));
  }
  if(y>.094+.69*(x-.022)*(x-.022) && x<.156)
    color=mix(vec3(.976,.691,.142),ink,freckles(p.xy*26.,.31));
  if(x<-.31)color=mix(ink,ivory,spot(.03,abs(x+.407+.64*y*y)));
  if(skinSection>.5)color=x<-.11?vec3(.331,.396,.414):ink;
  color=mix(color,ivory,spot(.02,abs(x-.319+.424*y))*smoothstep(.01,.09,y));
  float mouth=length(vec2(x-.514,1.35*(y+.031)));
  color=mix(color,ivory,spot(.096,mouth));
  color=mix(color,ink,spot(.083,mouth));
  color=mix(color,vec3(1.,.516,.019),spot(.068,mouth));
  color=eye(color,(p.xy-vec2(.202,.111))/.028);
`,
  0.156,
  true,
);
regional(
  "Redtooth triggerfish",
  redtoothBody,
  24,
  12,
  [0, 1, 2, 4, 5, 23, 24, 26, 27],
  `
  color=mix(vec3(.089,.125,.265),vec3(.192,.351,.635),smoothstep(-.098,.237,y+.17*x));
  color=mix(color,vec3(.193,.535,.652),smoothstep(.174,.396,x));
  float cheek=abs(y+.42*x-.201);
  if(x>.197)color=mix(color,ink,spot(.008,abs(cheek-.023)));
  if(skinSection>.5)color=mix(vec3(.129,.128,.301),azure,.51*smoothstep(.122,.258,abs(y)));
  if(x>.476)color=vec3(.792,.169,.124);
  color=eye(color,(p.xy-vec2(.202,.111))/.029);
`,
  0.185,
);
regional(
  "Indian triggerfish",
  indianBody,
  23,
  6,
  [1, 2, 3, 20, 24, 25, 27],
  `
  color=mix(vec3(.099,.113,.127),vec3(.224,.289,.173),smoothstep(.174,.372,x));
  color+=.046*freckles(p.xy*vec2(27.,34.),.358);
  if(skinSection>.5)color=ink;
  float base=abs(y)-.19-.46*x;
  if(x>-.274 && x<.012)color=mix(color,vec3(.739,.902,.933),spot(.009,abs(base)));
  if(x<-.331) color=mix(ink,ivory,spot(.01,abs(x+.395+3.63*y*y)));
  color=eye(color,(p.xy-vec2(.202,.111))/.024);
`,
  0.154,
);
regional(
  "Picasso triggerfish",
  triggerBody,
  19,
  1,
  [8, 20, 21, 28, 29],
  `
  color=mix(ivory,vec3(.674,.588,.414),smoothstep(-.069,.05,y));
  if(x<-.331 || skinSection>.5)color=vec3(.687,.742,.708);
  if(x<-.155 && x>-.315)color=mix(color,ink,spot(.011,abs(abs(y)-.021)));
  if(y<.047 && x>-.198 && x<.228)color=mix(color,ink,spot(.083,abs(x+.043-.91*y)));
  float bridle=x-.203+.42*(y-.111);
  if(y>.014 && x>.08)color=mix(color,ink,spot(.066,abs(bridle)));
  if(y>.036 && x>.08)color=mix(color,azure,spot(.008,abs(abs(bridle)-.046)));
  if(x>.159)color=mix(color,vec3(.959,.588,.042),spot(.018,abs(y+.294*x-.107)));
  color=eye(color,(p.xy-vec2(.202,.111))/.028);
`,
  0.17,
);
regional(
  "Blue triggerfish",
  triggerBody,
  16,
  1,
  [0, 2, 24, 25],
  `
  vec2 cells=vec2(17.*x+sin(27.*y),24.*y+sin(24.*x));
  float net=abs(mottling(cells)+.074*cos(78.*y+sin(57.*x)));
  color=mix(vec3(.938,.567,.176),vec3(.096,.319,.793),spot(.083,net));
  if(skinSection>.5 || x<-.33)color=mix(azure,lemon,freckles(p.xy*29.,.299));
  color=eye(color,(p.xy-vec2(.202,.111))/.031);
`,
  0.171,
  true,
);

// Broad mouths and rounded caudal fins distinguish the groupers. Scale
// the pigment cells separately on the head and along the flanks.
const hindShape = roundtailFish("hind");
const hindFace = `
  color*=1.-.6*spot(.004,abs(y-.443*(x-.461)+.022))*smoothstep(.321,.39,x);
  color=eye(color,(p.xy-vec2(.334,.054))/.029);
`;
regional(
  "Peacock grouper",
  hindShape,
  38,
  1,
  [0, 1, 3, 4, 20, 21, 23, 24, 25, 26, 27, 29],
  `
  color=mix(vec3(.498,.339,.236),vec3(.251,.197,.168),smoothstep(-.139,.105,y));
  if(x<.06)color+=.137*spot(.245,abs(fract((x-.134*y)*15.)-.5));
  color+=vec3(.283,.251,.183)*spot(.076,length(p.xy-vec2(.124,-.109)));
  vec2 cell=(p.xy+.004*sin(p.yx*41.))*vec2(27.,32.);
  color=mix(color,ink,freckles(cell,.293));
  color=mix(color,vec3(.195,.635,.953),freckles(cell,.189));
` + hindFace,
  0.62,
);
regional(
  "Coral hind",
  hindShape,
  27,
  1,
  [0, 1, 2, 3, 4, 5, 20, 23, 24, 25, 26, 27],
  `
  color=mix(vec3(.991,.403,.116),vec3(.739,.184,.108),smoothstep(-.14,.123,y));
  color+=.088*mottling(p.xy*12.);
  vec2 cell=p.xy*vec2(28.,29.)+.17*vec2(sin(33.*y),cos(21.*x));
  color=mix(color,vec3(.161,.343,.472),freckles(cell,.235));
  color=mix(color,vec3(.456,.811,.99),freckles(cell,.167));
` + hindFace,
  0.58,
);
regional(
  "Honeycomb grouper",
  hindShape,
  19,
  1,
  [6, 8, 12, 13, 14, 16, 17, 18, 19, 21, 22, 28, 29],
  `
  vec2 cell=p.xy*vec2(22.,26.)+.114*sin(p.yx*29.);
  float band=.56+.44*cos(32.*x+.51*sin(19.*y));
  vec3 umber=mix(vec3(.554,.342,.175),vec3(.216,.135,.078),band);
  color=mix(vec3(.91,.849,.696),umber,freckles(cell,.437));
  color+=.046*mottling(p.xy*29.);
` + hindFace,
  0.587,
);
regional(
  "Chocolate hind",
  hindShape,
  21,
  1,
  [6, 7, 11, 12, 14, 16, 18, 19, 30, 31, 40],
  `
  float band=abs(fract((x-.094*y+.006*sin(29.*x))*12.)-.5);
  color=mix(vec3(.474,.323,.249),vec3(.293,.167,.09),1.-smoothstep(.16,.306,band));
  if(x>.19 || skinSection>.5)color=vec3(.371,.272,.171);
  color+=.073*mottling(p.xy*39.);
  color=mix(color,ink,spot(.029,length(p.xy-vec2(.212,.049))));
` + hindFace,
  0.604,
);

const smallWrasse = roundtailFish("wrasse");
regional(
  "Bluestreak cleaner wrasse",
  smallWrasse,
  10,
  2,
  [
    0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
    23, 24, 25, 26, 27, 28, 29,
  ],
  `
  color=mix(vec3(.213,.692,.96),ivory,smoothstep(-.315,.312,x));
  float band=abs(y-.018-.021*sin(x*7.)+.41*max(0.,x-.326));
  color=mix(color,ink,spot(.019+.056*(1.-smoothstep(-.49,.202,x)),band));
  if(skinSection>.5)color=mix(azure,ivory,.57);
  color=eye(color,(p.xy-vec2(.314,.028))/.022);
`,
  0.693,
);
regional(
  "Sixline wrasse",
  smallWrasse,
  7,
  2,
  [0, 4, 5, 8, 20, 21, 22, 23, 25, 28, 29],
  `
  color=vec3(.273,.212,.546);
  float offset=y+.111*x*x;
  if(abs(offset)<.086)color=mix(color,vec3(1.,.537,.126),spot(.174,abs(fract(offset*35.)-.5)));
  if(x>.215)color=mix(color,vec3(.887,.382,.176),.832);
  if(x<-.233)color=vec3(.221,.691,.343);
  color=mix(color,ink,spot(.019,length(p.xy-vec2(-.286,.032))));
  color=eye(color,(p.xy-vec2(.314,.028))/.029);
`,
  0.41,
);
regional(
  "Green birdmouth wrasse",
  wrasseProfile(false),
  23,
  1,
  [1, 2, 4, 5, 20, 24, 25, 26, 27],
  `
  color=mix(vec3(.077,.712,.568),vec3(.136,.313,.314),smoothstep(-.063,.103,y));
  color+=vec3(.019,.082,.077)*freckles(p.xy*vec2(32.,46.),.393);
  color=mix(color,vec3(.321,.716,.147),smoothstep(.218,.431,x));
  if(skinSection>1.5 || x<-.338)color=vec3(.089,.281,.412);
  color=eye(color,(p.xy-vec2(.236,.027))/.025);
`,
  0.448,
);
regional(
  "Humphead wrasse",
  wrasseProfile(true),
  93,
  1,
  [2, 25],
  `
  color=mix(vec3(.247,.691,.566),vec3(.13,.372,.282),smoothstep(-.129,.175,y));
  float squiggle=x+.012*sin(82.*y)+.021*sin(28.*x+51.*y);
  if(x>.134)squiggle=y+.019*sin(31.*x+34.*y)+.012*sin(45.*x-23.*y);
  color=mix(color,vec3(.068,.235,.217),spot(.117,abs(fract(squiggle*39.)-.5)));
  if(x>.431)color=vec3(.683,.594,.322);
  if(skinSection>.5 || x<-.333)color=mix(vec3(.084,.352,.398),azure,freckles(p.xy*42.,.219));
  if(x>.16 && x<.34)color=mix(color,ink,spot(.006,abs(abs(y-.18*x-.009)-.016)));
  color=eye(color,(p.xy-vec2(.321,.065))/.021);
`,
  0.471,
  true,
);
regional(
  "Checkerboard wrasse",
  smallWrasse,
  17,
  2,
  [0, 3, 8, 20, 21, 24, 25, 28, 29],
  `
  color=mix(vec3(.11,.257,.272),vec3(.762,.907,.822),freckles(p.xy*vec2(27.,43.),.4));
  if(x>.19)color=mix(vec3(.087,.679,.559),vec3(.93,.482,.173),
    spot(.149,abs(fract((y+.018*cos(37.*x))*34.)-.5)));
  if(x<-.331 || skinSection>.5)color=vec3(.19,.654,.697);
  color=mix(color,lemon,spot(.029,length(p.xy-vec2(.124,.093))));
  color=eye(color,(p.xy-vec2(.314,.028))/.023);
`,
  0.432,
);

regional(
  "Moorish idol",
  discFish("banner", 0.277),
  19,
  2,
  [1, 2, 4, 5, 8, 20, 21, 23, 24, 25, 26, 27, 28, 29],
  `
  float q=x+.71*y*y;
  color=mix(ivory,lemon,smoothstep(-.184,.024,x));
  if(abs(q-.201)<.095 || abs(q+.163)<.057)color=ink;
  if(x>.299)color=ivory;
  if(x>.348 && y<.05)color=ink;
  if(length(p.xy-vec2(.362,.008))<.039)color=vec3(.93,.598,.069);
  if(x<-.341)color=x<-.479?ivory:ink;
  if(y>.308)color=ivory;
  color=eye(color,(p.xy-vec2(.28,.066))/.029);
`,
  0.58,
);
regional(
  "Convict surgeonfish",
  tangBody,
  16,
  11,
  [8, 20, 21, 25, 28, 29],
  `
  color=mix(vec3(.827,.906,.891),vec3(.811,.827,.483),smoothstep(.03,.208,y));
  float bar=abs(fract((x-.309+.14*y*y)*8.26+.5)-.5);
  if(x<.355 && x>-.343)color=mix(color,ink,spot(.097,bar));
  if(x<-.343 || skinSection>1.5)color=vec3(.657,.757,.694);
  color=eye(color,(p.xy-vec2(.305,.062))/.034);
`,
  0.562,
);
regional(
  "Yellow boxfish",
  boxfishBody,
  7,
  1,
  [
    0, 2, 6, 8, 11, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 28, 29, 30,
    31, 40,
  ],
  `
  vec2 grid=vec2(x,y+.41*z)*vec2(9.,10.);
  color=mix(vec3(.994,.844,.091),ink,freckles(grid,.244));
  if(skinSection>.5 || x<-.31)color=vec3(.797,.787,.462);
  if(x>.426)color=vec3(.943,.725,.289);
  color=eye(color,(p.xy-vec2(.319,.093))/.052);
`,
  0.108,
  true,
);
regional(
  "Yellow longnose butterflyfish",
  discFish("copper", 0.242),
  18,
  2,
  [0, 1, 2, 3, 4, 5, 8, 20, 21, 23, 24, 25, 26, 27],
  `
  color=lemon;
  if(x>.149-.24*y)color=y>.033+.26*(x-.243)?ink:ivory;
  if(x<-.338)color=vec3(.729,.805,.744);
  color=mix(color,ink,spot(.033,length(p.xy-vec2(-.162,-.222))));
  color=eye(color,(p.xy-vec2(.256,.062))/.031);
`,
  0.622,
);

const residentPaint = `
  uniform int reefSpecies;
  float freckles(vec2 pixel,float radius){
    pixel.x+=.5*floor(pixel.y);
    vec2 index=floor(pixel);
    vec2 delta=vec2(hashSpot(index)-.5,hashSpot(index.yx)-.5)*.26;
    return spot(radius,length(fract(pixel)-.5+delta));
  }
  vec3 reefMarkings(vec3 p){
    float x=p.x, y=p.y, z=abs(p.z);
    vec3 lemon=vec3(1.,.791,.068),ivory=vec3(.953,.966,.912);
    vec3 ink=vec3(.039,.061,.086),azure=vec3(.063,.499,.958);
    vec3 color=ivory;
    switch(reefSpecies){
      ${residents.map((fish) => `case ${fish.style}:{${fish.paint} break;}`).join("\n")}
    }
    return color;
  }
`;

// A travelling bend passes down the spine. Adjust normals with the derivative
// of the displacement so specular highlights turn with the caudal fin.
function skin(species, clock) {
  const residentFish = species.style !== undefined;
  const material = new THREE.MeshPhongMaterial({
    shininess: 40,
    specular:
      species.period > 2 ? 0x263138 : residentFish ? 0x48564c : 0x8299a2,
  });
  material.customProgramCacheKey = () =>
    residentFish ? "reef-fish" : species.name;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.swimTime = clock;
    if (residentFish) {
      shader.uniforms.reefSpecies = { value: species.style };
      shader.uniforms.finMotion = {
        value:
          species.motion ??
          (species.build === triggerBody || species === puffer
            ? 0.19
            : species === tailspotWrasse || species === blackspotTusk
              ? 0.36
              : species.build === parrotBody || species.build === wrasseBody
                ? 0.52
                : 0.76),
      };
    }
    const swim =
      species === ray
        ? `
      float span=abs(position.z)*2.;
      float wave=phase-1.6*span+position.x*3.;
      float lift=.26*sin(wave)*span*span;
      float slope=sign(position.z)*.52*span*(2.*sin(wave)-1.6*span*cos(wave));
      objectNormal.z-=slope*objectNormal.y;
      vec3 displacement=vec3(0.,lift,-position.z*.78*lift*lift);
    `
        : `
      float flex=clamp(.47-position.x,0.,1.);
      float wave=phase+position.x*5.27;
      float sway=amplitude*.134*flex*flex*sin(wave);
      float slope=amplitude*.134*flex*(5.27*flex*cos(wave)-2.*sin(wave));
      objectNormal.x-=slope*objectNormal.z;
      vec3 displacement=vec3(1.86*sway*sway,0.,sway);
    `;
    const fins = residentFish
      ? `
      // Oar-like pectoral strokes and a travelling ripple along opposed
      // dorsal and anal fins. Triggers hold the trunk almost rigid.
      displacement*=finMotion;
      objectNormal.x+=(1.-finMotion)*slope*objectNormal.z;
      if(section>1.5){
        float tip=smoothstep(.064,.166,abs(position.z));
        displacement.z+=sign(position.z)*.043*tip*sin(phase*1.63);
        displacement.y+=.059*tip*cos(phase*1.63-.48);
        displacement.x+=.029*tip*sin(phase*1.63+.31);
      } else if(section>.5){
        float blade=smoothstep(.09,.285,abs(position.y));
        displacement.z+=blade*.062*(1.-finMotion)*sin(phase*2.2+position.x*19.);
        if(position.y>.312){
          float trail=position.y-.312;
          displacement.z+=trail*.29*sin(phase-7.*trail);
          displacement.y+=trail*.116*cos(phase-7.*trail);
        }
      }
    `
      : "";
    shader.vertexShader =
      `
      ${residentFish ? "uniform float finMotion;" : ""}
      varying vec3 skinPoint;
      varying float skinSection;
      varying float hueShift;
      attribute float section;
      uniform float swimTime;
      attribute vec2 beat;
    ` +
      shader.vertexShader
        .replace(
          "#include <beginnormal_vertex>",
          `#include <beginnormal_vertex>
        // Asynchronous stroke packets interrupted by short glides.
        float pace=swimTime*beat.x;
        float burst=pace*.154+beat.y*1.63;
        float phase=pace+beat.y+.86*sin(burst)+.31*sin(pace*.27+beat.y);
        float amplitude=.87+.17*cos(burst)+.072*sin(beat.y+pace*.071);
        ` +
            swim +
            fins,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
        skinPoint=position;
        skinSection=section;
        hueShift=sin(beat.y);
        transformed += displacement;
      `,
        );
    shader.fragmentShader =
      markings +
      (residentFish ? residentPaint : "") +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      vec3 p=skinPoint;
      // Local pigment variation across flanks while preserving fin and eye
      // landmarks. Separate left and right sides using the lateral coordinate.
      float flankMask=(1.-smoothstep(.19,.31,abs(p.x)))*(1.-step(.5,skinSection));
      p.x+=flankMask*.0065*hueShift*sin(p.y*44.+hueShift*7.+sign(p.z));
      p.y+=flankMask*.0048*cos(27.*p.x+hueShift*23.);
      float x=p.x, y=p.y, z=abs(p.z);
    ` +
          (residentFish ? "vec3 color=reefMarkings(p);" : species.pattern) +
          (species.length
            ? `
      // Individual color variation, scales and ray striations on fins.
      float scales=cos(255.*x+sin(y*176.))*cos(187.*y);
      float micro=1.-smoothstep(.001,.016,fwidth(x)+fwidth(y));
      float rays=sin(72.*atan(y,max(.001,.016-x)));
      color*=1.+vec3(.16,.081,-.047)*hueShift;
      color+=micro*(skinSection>.5 || x<-.34 ? .068*rays : .048*scales);
      if(x>.39 && z<.058) color*=1.-.56*spot(.003,abs(y+.038-.192*(x-.39)));
    `
            : "") +
          `
      diffuseColor.rgb=color*color;
    `,
      );
    if (species.length)
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <specularmap_fragment>",
        `#include <specularmap_fragment>
      specularStrength*=.14+.86*smoothstep(.03,.47,dot(color,color));`,
      );
  };
  return material;
}

export {
  whale,
  leopard,
  ray,
  fusilier,
  scissortail,
  yellowtail,
  yellowband,
  runner,
  glassfish,
  scad,
  chromis,
  snapper,
  bigeyeSnapper,
  barracuda,
  yellowBarracuda,
  jack,
  spottedTrevally,
  giantTrevally,
  grouper,
  batfish,
  anemonefish,
  remora,
  butterfly,
  residents,
  banner,
  copper,
  hongKong,
  lined,
  eightband,
  andaman,
  collar,
  pyramid,
  blueRing,
  emperor,
  blacktail,
  titan,
  amberTrigger,
  orangeTrigger,
  bluebar,
  redlip,
  moon,
  doubleBar,
  java,
  dusky,
  oriental,
  harlequin,
  powder,
  surgeon,
  puffer,
  indoSergeant,
  scissorSergeant,
  threeSpot,
  blackspotTusk,
  bluelinedHind,
  tailspotWrasse,
  skin,
};

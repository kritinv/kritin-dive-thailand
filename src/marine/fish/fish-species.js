import { hammerhead } from "./species/scalloped-hammerhead.js";
import { greyReef } from "./species/grey-reef-shark.js";
import { guideFishes } from "./guide/index.js";
import { losinFish } from "./losin/index.js";
import { reefSpecialists } from "./reef-specialists/index.js";
import { checklist } from "./checklist/index.js";
import { regionalFishes } from "./regional/index.js";
import { barracudas } from "./barracudas/index.js";
import { discResidents } from "./disc/index.js";
import { reefSchools } from "./reef-schools/index.js";
import { labrids } from "./labrids/index.js";
import { kingAngel } from "./species/king-angelfish.js";
import { finescale } from "./species/finescale-triggerfish.js";
import { leopardGrouper } from "./species/leopard-grouper.js";
import * as THREE from "three";
import { whale } from "./species/whale-shark.js";
import { leopard } from "./species/leopard-shark.js";
import { swimmingProfile, fishSwim } from "./locomotion.js";
import { sharkUniforms, sharkSwim } from "./shark-swim.js";
import { ray, mantaSwim } from "./species/oceanic-manta-ray.js";
import { fusilier } from "./species/yellowback-fusilier.js";
import { scissortail } from "./species/scissortail-fusilier.js";
import { yellowtail } from "./species/yellowtail-fusilier.js";
import { yellowband } from "./species/yellowband-fusilier.js";
import { runner } from "./species/rainbow-runner.js";
import { dogtooth } from "./species/dogtooth-tuna.js";
import { tuna } from "./species/tuna.js";
import { glassfish } from "./species/glassfish.js";
import { scad } from "./species/yellowstripe-scad.js";
import { chromis } from "./species/blue-green-chromis.js";
import { snapper } from "./species/bluestripe-snapper.js";
import { bigeyeSnapper } from "./species/bigeye-snapper.js";
import { barracuda } from "./species/chevron-barracuda.js";
import { yellowBarracuda } from "./species/yellowtail-barracuda.js";
import { jack } from "./species/bigeye-trevally.js";
import { spottedTrevally } from "./species/yellowspotted-trevally.js";
import { giantTrevally } from "./species/giant-trevally.js";
import { grouper } from "./species/brown-marbled-grouper.js";
import { batfish } from "./species/pinnate-batfish.js";
import { longfin } from "./species/longfin-batfish.js";
import { orbicular } from "./species/orbicular-batfish.js";
import { youngPinnate } from "./species/juvenile-pinnate-batfish.js";
import { anemonefish } from "./species/pink-anemonefish.js";
import { remora } from "./species/remora.js";
import { butterfly } from "./species/threadfin-butterflyfish.js";
import { banner } from "./species/longfin-bannerfish.js";
import { copper } from "./species/copperband-butterflyfish.js";
import { hongKong } from "./species/wiebels-butterflyfish.js";
import { lined } from "./species/lined-butterflyfish.js";
import { eightband } from "./species/eight-banded-butterflyfish.js";
import { andaman } from "./species/andaman-butterflyfish.js";
import { collar } from "./species/white-collar-butterflyfish.js";
import { pyramid } from "./species/black-pyramid-butterflyfish.js";
import { blueRing } from "./species/blue-ringed-angelfish.js";
import { emperor } from "./species/emperor-angelfish.js";
import { blacktail } from "./species/blacktail-angelfish.js";
import { titan } from "./species/titan-triggerfish.js";
import { amberTrigger } from "./species/yellowmargin-triggerfish.js";
import { orangeTrigger } from "./species/orange-lined-triggerfish.js";
import { bluebar } from "./species/bluebarred-parrotfish.js";
import { redlip } from "./species/redlip-parrotfish.js";
import { moon } from "./species/moon-wrasse.js";
import { doubleBar } from "./species/double-barred-rabbitfish.js";
import { java } from "./species/java-rabbitfish.js";
import { dusky } from "./species/dusky-rabbitfish.js";
import { oriental } from "./species/oriental-sweetlips.js";
import { harlequin } from "./species/harlequin-sweetlips.js";
import { powder } from "./species/powderblue-surgeonfish.js";
import { surgeon } from "./species/lined-surgeonfish.js";
import { puffer } from "./species/white-spotted-puffer.js";
import { indoSergeant } from "./species/indo-pacific-sergeant.js";
import { scissorSergeant } from "./species/scissortail-sergeant.js";
import { threeSpot } from "./species/threespot-dascyllus.js";
import { blackspotTusk } from "./species/blackspot-tuskfish.js";
import { bluelinedHind } from "./species/bluelined-hind.js";
import { tailspotWrasse } from "./species/tailspot-wrasse.js";
import { clownTriggerfish } from "./species/clown-triggerfish.js";
import { redtoothTriggerfish } from "./species/redtooth-triggerfish.js";
import { indianTriggerfish } from "./species/indian-triggerfish.js";
import { picassoTriggerfish } from "./species/picasso-triggerfish.js";
import { blueTriggerfish } from "./species/blue-triggerfish.js";
import { peacockGrouper } from "./species/peacock-grouper.js";
import { coralHind } from "./species/coral-hind.js";
import { honeycombGrouper } from "./species/honeycomb-grouper.js";
import { chocolateHind } from "./species/chocolate-hind.js";
import { bluestreakCleanerWrasse } from "./species/bluestreak-cleaner-wrasse.js";
import { sixlineWrasse } from "./species/sixline-wrasse.js";
import { greenBirdmouthWrasse } from "./species/green-birdmouth-wrasse.js";
import { humpheadWrasse } from "./species/humphead-wrasse.js";
import { checkerboardWrasse } from "./species/checkerboard-wrasse.js";
import { moorishIdol } from "./species/moorish-idol.js";
import { convictSurgeonfish } from "./species/convict-surgeonfish.js";
import { yellowBoxfish } from "./species/yellow-boxfish.js";
import { yellowLongnoseButterflyfish } from "./species/yellow-longnose-butterflyfish.js";
import { schoolingBanner } from "./species/schooling-bannerfish.js";

import { bengalSergeant } from "./species/bengal-sergeant.js";
import { lemonDamsel } from "./species/lemon-damsel.js";
import { neonDamsel } from "./species/neon-damsel.js";
import { reticulateDascyllus } from "./species/reticulate-dascyllus.js";
import { regalDemoiselle } from "./species/regal-demoiselle.js";
import { juvenileBlackDamselfish } from "./species/juvenile-black-damselfish.js";
import { juvenileScarfaceDamsel } from "./species/juvenile-scarface-damsel.js";
import { pastelGreenWrasse } from "./species/pastel-green-wrasse.js";
import { ocellateButterflyfish } from "./species/ocellate-butterflyfish.js";
import { raccoonButterflyfish } from "./species/raccoon-butterflyfish.js";
import { blackwedgedButterflyfish } from "./species/blackwedged-butterflyfish.js";
import { melonButterflyfish } from "./species/melon-butterflyfish.js";
import { regalAngelfish } from "./species/regal-angelfish.js";
import { brownTang } from "./species/brown-tang.js";
import { allensDamsel } from "./species/allens-damsel.js";
import { sixbarAngel } from "./species/sixbar-angelfish.js";
import { coralRabbit } from "./species/coral-rabbitfish.js";
import { orangeSpinefoot } from "./species/orangespotted-spinefoot.js";
import { goldRabbit } from "./species/goldspotted-rabbitfish.js";
import { yellowSergeant } from "./species/yellowtail-sergeant.js";
import { surgeDamsel } from "./species/surge-damsel.js";
import { argusWrasse } from "./species/argus-wrasse.js";
import { cloudyDascyllus } from "./species/cloudy-dascyllus.js";

// The array order fixes the reef shader branches and seeded resident pools.
// Assign IDs here so module import order can never change which paint a fish uses.
const residents = [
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
  clownTriggerfish,
  redtoothTriggerfish,
  indianTriggerfish,
  picassoTriggerfish,
  blueTriggerfish,
  peacockGrouper,
  coralHind,
  honeycombGrouper,
  chocolateHind,
  bluestreakCleanerWrasse,
  sixlineWrasse,
  greenBirdmouthWrasse,
  humpheadWrasse,
  checkerboardWrasse,
  moorishIdol,
  convictSurgeonfish,
  yellowBoxfish,
  yellowLongnoseButterflyfish,
  schoolingBanner,
  bengalSergeant,
  lemonDamsel,
  neonDamsel,
  reticulateDascyllus,
  regalDemoiselle,
  juvenileBlackDamselfish,
  juvenileScarfaceDamsel,
  pastelGreenWrasse,
  ocellateButterflyfish,
  raccoonButterflyfish,
  blackwedgedButterflyfish,
  melonButterflyfish,
  regalAngelfish,
  brownTang,
  allensDamsel,
  sixbarAngel,
  coralRabbit,
  orangeSpinefoot,
  goldRabbit,
  yellowSergeant,
  surgeDamsel,
  argusWrasse,
  cloudyDascyllus,
  kingAngel,
  finescale,
  leopardGrouper,
  ...labrids,
  ...discResidents,
  ...reefSchools,
  ...barracudas,
  ...regionalFishes,
  ...checklist,
  ...losinFish,
  ...reefSpecialists,
  ...guideFishes,
  greyReef,
  hammerhead,
];
residents.forEach((species, style) => {
  species.style = style;
});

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
  float cornea=0.;
  vec3 eye(vec3 color, vec2 relative) {
    float d = length(relative);
    // Fade iris fibres and corneal reflections before they alias into
    // bright dots on distant schools.
    float closeEye=1.-smoothstep(.055,.36,fwidth(d));
    float lid=spot(1.11,d);
    cornea=max(cornea,closeEye*lid);
    float socket=closeEye*(1.-smoothstep(1.06,1.43,d));
    color*=1.+socket*(.14*relative.y-.12);
    color=mix(color,vec3(.046,.075,.084),lid*.91);
    vec3 iris=mix(vec3(.515,.541,.419),vec3(.218,.258,.253),smoothstep(-.68,.82,relative.y));
    float angle=atan(relative.y,relative.x+.00001);
    float fibres=sin(49.*angle+13.*d)+.55*sin(97.*angle-6.*d);
    iris+=closeEye*(.043*fibres+.094*spot(.044,abs(d-.76)));
    color=mix(color,iris,spot(.951,d));
    color=mix(color,vec3(.017,.033,.042),spot(.664,d));
    float sky=smoothstep(.025,.52,relative.y+.35*relative.x*relative.x);
    color+=cornea*sky*vec3(.111,.192,.221);
    float glint=spot(.097,length((relative-vec2(-.22,.32))*vec2(.68,1.58)));
    return mix(color,vec3(.85,.96,.99),glint*closeEye);
  }
`;

// Limit shader branches to one group of markings per draw. The same
// material program can be reused across dives regardless of site order.
const bankSize = 32;
const bankOf = (species) => Math.floor(species.style / bankSize);
const programs = new Map();
function residentPaint(species) {
  const bank = bankOf(species);
  if (programs.has(bank)) return programs.get(bank);
  const paint = `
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
      ${residents
        .slice(bank * bankSize, (bank + 1) * bankSize)
        .map((fish) => `case ${fish.style}:{${fish.paint} break;}`)
        .join("\n")}
    }
    return color;
  }
`;

  programs.set(bank, paint);
  return paint;
}

// A travelling bend passes down the spine. Adjust normals with the derivative
// of the displacement so specular highlights turn with the caudal fin.
// Use the same fade in the shader and when inspecting fish. Otherwise
// an invisible foreground fish can steal clicks intended for the reef.
const lens = { maxSize: 1.8, near: 0.18, start: 0.93, far: 0.36, end: 1.22 };

export function coveredByLens(matrix, origin) {
  const m = matrix.elements;
  const size = Math.hypot(m[0], m[1], m[2]);
  if (size >= lens.maxSize) return false;
  const distance = Math.hypot(
    m[12] - origin.x,
    m[13] - origin.y,
    m[14] - origin.z,
  );
  // Pick the foreground when at least half its pixels survive dithering.
  return distance < (lens.near + lens.far + (lens.start + lens.end) * size) / 2;
}

function skin(species, clock, spine, chaseCamera = { value: false }) {
  const residentFish = species.style !== undefined;
  const material = new THREE.MeshPhongMaterial({
    shininess: 40,
    specular:
      species.period > 2 ? 0x263138 : residentFish ? 0x48564c : 0x8299a2,
  });
  material.userData.chaseCamera = chaseCamera;
  material.customProgramCacheKey = () =>
    residentFish && !spine && !species.wings
      ? "reef-fish-" + bankOf(species)
      : species.name;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.swimTime = clock;
    shader.uniforms.chaseCamera = chaseCamera;
    if (residentFish) {
      shader.uniforms.reefSpecies = { value: species.style };
    }
    let declarations = "",
      swim;
    if (spine) {
      shader.uniforms.spine = { value: spine.bones };
      shader.uniforms.stroke = { value: spine.controls };
      declarations =
        sharkUniforms +
        "const float finRoot=" +
        species.spine.finRoot +
        ";\n" +
        "const float finLength=" +
        species.spine.finLength +
        ";\n";
      if (spine.feeding) {
        shader.uniforms.feeding = spine.feeding;
        declarations += `
          #define FILTER_FEEDER
          attribute vec4 jawPose;
          uniform float feeding;
        `;
      }
      swim = sharkSwim;
    } else if (species === ray || species.wings) {
      swim = mantaSwim;
    } else {
      shader.uniforms.gait = {
        value: new THREE.Vector4(...swimmingProfile(species)),
      };
      declarations =
        "uniform vec4 gait; attribute vec4 effort; attribute vec3 puffPosition; attribute vec3 puffNormal;";
      swim = fishSwim;
    }
    shader.vertexShader =
      `
      ${declarations}
      varying vec3 skinPoint;
      varying float skinSection;
      varying float hueShift;
      uniform bool chaseCamera;
      flat varying float lensCoverage;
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
        ` + swim,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
        skinPoint=position;
        skinSection=section;
        hueShift=sin(beat.y);
        transformed += displacement;
        // In the trailing view the lens is several metres behind the
        // swimmer. A whole fish can cross its near plane. Mask by instance
        // centre so fins, eyes and body pass the lens as a single animal.
        lensCoverage=1.;
        #ifdef USE_INSTANCING
          if(chaseCamera){
            float bodyLength=length(instanceMatrix[0].xyz);
            if(bodyLength<${lens.maxSize}){
              float range=distance(instanceMatrix[3].xyz,cameraPosition);
              lensCoverage=smoothstep(${lens.near}+${lens.start}*bodyLength,${lens.far}+${lens.end}*bodyLength,range);
            }
          }
        #endif
      `,
        );
    shader.fragmentShader =
      "flat varying float lensCoverage;\n" +
      markings +
      (residentFish ? residentPaint(species) : "") +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      // Stable subpixel coverage retains opaque depth ordering in dense
      // schools without changing the path, timing or alarm of any fish.
      if(lensCoverage<1.){
        float threshold=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        if(lensCoverage<=threshold) discard;
      }
      vec3 p=skinPoint;
      // Local pigment variation across flanks while preserving fin and eye
      // landmarks. Separate left and right sides using the lateral coordinate.
      float flankMask=${species === whale ? "0." : "(1.-smoothstep(.19,.31,abs(p.x)))*(1.-step(.5,skinSection))"};
      p.x+=flankMask*.0065*hueShift*sin(p.y*44.+hueShift*7.+sign(p.z));
      p.y+=flankMask*.0048*cos(27.*p.x+hueShift*23.);
      float x=p.x, y=p.y, z=abs(p.z);
    ` +
          (residentFish ? "vec3 color=reefMarkings(p);" : species.pattern) +
          (spine || species.wings
            ? ""
            : species.tuna
              ? `
      color*=1.+vec3(.076,.036,-.022)*hueShift;
    `
              : species.length
                ? `
      // Individual color variation, scales and ray striations on fins.
      float scales=cos(255.*x+sin(y*176.))*cos(187.*y);
      float micro=1.-smoothstep(.001,.016,fwidth(x)+fwidth(y));
      float rays=sin(72.*atan(y,max(.001,.016-x)));
      color*=1.+vec3(.16,.081,-.047)*hueShift;
      color+=micro*(skinSection>.5 || x<-.34 ? .068*rays : .048*scales);
      ${species === jack ? "" : "if(x>.39 && z<.058) color*=1.-.56*spot(.003,abs(y+.038-.192*(x-.39)));"}
    `
                : "") +
          `
      diffuseColor.rgb=color*color;
    `,
      );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      // Mirror the bright opening overhead on the cornea. Highlights move
      // with the eye, unlike the pigment and iris fibres beneath the lens.
      if(cornea>0.){
        vec3 irisSky=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
        outgoingLight+=vec3(.081,.127,.151)*cornea*smoothstep(.31,.81,irisSky.y);
      }
      #include <opaque_fragment>`,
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
  tuna,
  dogtooth,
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
  longfin,
  orbicular,
  youngPinnate,
  anemonefish,
  remora,
  butterfly,
  residents,
  banner,
  schoolingBanner,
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

export { creole } from "./species/pacific-creolefish.js";
export { scissorDamsel } from "./species/scissortail-damselfish.js";
export { yellowSnapper } from "./species/yellow-snapper.js";
export { silversides } from "./species/silversides.js";

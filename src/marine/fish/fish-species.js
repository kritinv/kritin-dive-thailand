import * as THREE from "three";
import { whale } from "./species/whale-shark.js";
import { leopard } from "./species/leopard-shark.js";
import { ray } from "./species/oceanic-manta-ray.js";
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
  cloudyDascyllus,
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
  vec3 eye(vec3 color, vec2 relative) {
    float d = length(relative);
    color = mix(color, vec3(.04,.09,.1), spot(1.2,d));
    vec3 iris=mix(vec3(.26,.33,.33),vec3(.72,.75,.63),smoothstep(-.95,.75,relative.y));
    color = mix(color, iris, spot(1.01,d));
    color = mix(color, vec3(.01,.026,.035), spot(.71,d));
    return mix(color, vec3(.88,.94,.96), spot(.157,length(relative-vec2(.21,.29))));
  }
`;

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
        value: species.motion ?? 0.76,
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
        : species.tuna
          ? `
      // Thunniform propulsion. A small head reaction balances the
      // sweeping peduncle. The tail follows with a delayed rotation.
      float u=clamp((.112-position.x)/.612,0.,1.);
      float wave=phase+position.x*5.6;
      float sway=amplitude*(.082*u*u*sin(wave)+.009*position.x*sin(phase));
      float slope=amplitude*(.082*u*(5.6*u*cos(wave)-3.268*sin(wave))+.009*sin(phase));
      objectNormal.x-=slope*objectNormal.z;
      vec3 displacement=vec3(1.22*sway*sway,0.,sway);
    `
          : `
      float flex=clamp(.47-position.x,0.,1.);
      float wave=phase+position.x*5.27;
      float sway=amplitude*.134*flex*flex*sin(wave);
      float slope=amplitude*.134*flex*(5.27*flex*cos(wave)-2.*sin(wave));
      objectNormal.x-=slope*objectNormal.z;
      vec3 displacement=vec3(1.86*sway*sway,0.,sway);
    `;
    const fins = [jack, spottedTrevally, giantTrevally].includes(species)
      ? `
      // Fold the paired pectoral fins during the power stroke and flare
      // them in the glide. The posterior tip trails the root of the fin.
      if(section>1.5){
        float tip=smoothstep(.07,.186,abs(position.z));
        float lift=phase*.68-2.3*tip;
        float flare=.043*cos(lift)+.034*sin(burst);
        displacement.z+=sign(position.z)*tip*flare;
        displacement.y+=tip*(.035+.038*sin(lift));
        displacement.x+=tip*.34*flare;
        objectNormal.y+=tip*.17*sin(lift);
      }else if(section>.5&&position.x>-.26){
        float tip=smoothstep(.129,.233,abs(position.y));
        displacement.z+=tip*.012*sin(phase+position.x*10.);
      }else if(section<.5){
        float gill=smoothstep(.174,.26,position.x)*(1.-smoothstep(.26,.345,position.x));
        displacement.z+=position.z*gill*(.029+.029*sin(phase*.92));
      }
    `
      : species.batfish
        ? `
      // Small pectoral strokes hold station. Taller juvenile fins send a
      // travelling wave out to their soft tips independently of the tail.
      displacement*=.38;
      objectNormal.x+=.62*slope*objectNormal.z;
      if(section>1.5){
        float paddle=smoothstep(.063,.137,abs(position.z));
        displacement.z+=sign(position.z)*paddle*.054*sin(phase*2.);
        displacement.y+=paddle*.041*cos(phase*2.-.58);
      } else if(section>.5){
        float span=smoothstep(.192,${species.styleHeight.toFixed(3)},abs(position.y));
        float waveFin=phase*1.48+position.x*7.1-abs(position.y)*4.53;
        displacement.z+=span*${species.juvenile ? ".159" : ".047"}*sin(waveFin);
        displacement.x+=span*.028*cos(waveFin);
      }
    `
        : residentFish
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
          (species.tuna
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

import { reefShark } from "./reef-sharks.js";
import { regionalFish, livery } from "../regional/anatomy.js";
import {
  boxfishBody,
  tunaBody,
  leopardShark,
  discFish,
} from "../fish-geometry.js";
import { burrfish, filefish, lionfish } from "../reef-specialists/anatomy.js";
import { reefResident } from "../fish-families.js";
import { leopard } from "../species/leopard-shark.js";
import {
  moray,
  pipe,
  seahorse,
  pelagic,
  disc,
  benthic,
  bottomFish,
} from "./anatomy.js";

// Body, eye position, eye radius, stroke family, amplitude and maximum fin span.
// Models without paired fins use a span of zero.
const outlines = {
  eel: [moray(false), 0.438, 0.014, 0.009, "eel", 0.105, 0],
  ribbon: [moray(true), 0.438, 0.009, 0.007, "eel", 0.114, 0],
  pipe: [pipe("pipe"), 0.263, 0.007, 0.01, "reef", 0.033, 0],
  ghost: [pipe("ghost"), 0.263, 0.012, 0.017, "reef", 0.019, 0],
  cornet: [pipe("cornet"), 0.263, 0.004, 0.007, "reef", 0.065, 0],
  horse: [seahorse, 0.058, 0.382, 0.029, "boxfish", 0.003, 0],
  file: [filefish(false), 0.21, 0.103, 0.024, "trigger", 0.032, 0.142],
  box: [boxfishBody, 0.265, 0.066, 0.032, "boxfish", 0.026, 0.243],
  burr: [burrfish, 0.309, 0.065, 0.041, "puffer", 0.047, 0.223],
  lion: [lionfish, 0.327, 0.081, 0.043, "reef", 0.046, 0.375],
  frog: [bottomFish("frog"), 0.332, 0.157, 0.036, "reef", 0.022, 0.279],
  wasp: [bottomFish("wasp"), 0.339, 0.151, 0.036, "reef", 0.039, 0.279],
  rock: [bottomFish("rock"), 0.353, 0.108, 0.038, "reef", 0.041, 0.279],
  moth: [benthic("moth"), 0.237, 0.051, 0.023, "reef", 0.045, 0.421],
  sole: [benthic("sole"), 0.347, 0.014, 0.022, "reef", 0.073, 0.282],
  cobia: [pelagic("cobia"), 0.385, 0.018, 0.018, "trevally", 0.117, 0.11848],
  mahi: [pelagic("mahi"), 0.398, 0.012, 0.024, "trevally", 0.115, 0.14312],
  sail: [pelagic("sail"), -0.105, 0.008, 0.012, "tuna", 0.089, 0.10896],
  tuna: [tunaBody, 0.379, 0.013, 0.019, "tuna", 0.12, 0.101],
  bamboo: [leopardShark, 0.438, 0.01, 0.009],
  whipray: [disc("whipray"), 0.252, 0.031, 0.017],
  eagle: [disc("eagle"), 0.228, 0.017, 0.012],
  manta: [disc("manta"), 0.207, 0.011, 0.009],
  devil: [disc("devil"), 0.207, 0.011, 0.009],
};
const detail = {
  "Echidna nebulosa": "color=mix(color,lemon,freckles(p.xy*29.,.147)*.92);",
  "Rhinomuraena quaesita": "if(y>.016||x>.457) color=lemon;",
  "Gymnothorax flavimarginatus": "if(y>.029&&skinSection<.5)color=lemon;",
  "Doryrhamphus janssi":
    "color=mix(baseTone,accentTone,1.-smoothstep(.12,.18,abs(x)));",
  "Doryrhamphus excisus": "color=mix(baseTone,accentTone,spot(.009,abs(y)));",
  "Lutjanus ehrenbergii":
    "color=mix(color,ink,spot(.048,length(p.xy-vec2(-.101,.084))));",
  "Pempheris oualensis":
    "color=mix(color,ink,spot(.024,length(p.xy-vec2(.192,.019))));",
  "Chaetodon plebeius": "color=mix(color,ink,spot(.035,abs(x-.322+.36*y)));",
  "Coris gaimard":
    "if(x<0. && x>-.31)color=mix(color,azure,freckles(p.xy*31.,.187));",
  "Rachycentron canadum": "color=mix(color,ink,spot(.019,abs(y+.017)));",
  "Thunnus albacares": "if(x<-.16&&skinSection>.5)color=lemon;",
  "Istiophorus platypterus":
    "if(y>.06)color=mix(ink,azure,freckles(p.xy*35.,.261));",
  "Coryphaena hippurus":
    "if(x<-.33)color=lemon; else color=mix(color,azure,freckles(p.xy*22.,.134));",
  "Pterois russelii": "if(x<-.34)color=ivory;",
  "Mobula alfredi":
    "if(y>.0)color=mix(baseTone,ivory,spot(.065,length(vec2(x-.044,(z-.131+x*.46)*1.5))));",
  "Mobula mobular": "color=mix(ink,baseTone,smoothstep(.17,.33,z));",
  "Aetobatus ocellatus": "color=mix(baseTone,ivory,freckles(p.xz*24.,.135));",
  "Himantura uarnak":
    "color=mix(baseTone,accentTone,smoothstep(.26,.46,length(fract(p.xz*19.)-.5)));",
};

export function guideFish({ shape, body, accent, mark, ...record }) {
  const { length, count, scientificName: id } = record;
  const wings = ["manta", "devil", "eagle", "whipray"].includes(shape);
  const articulated = ["shark", "bamboo"].includes(shape);
  const hunter = ["cobia", "mahi", "sail", "tuna", "jack"].includes(shape);
  const offshore = hunter || wings || articulated;
  const nearFloor = [
    "sole",
    "moth",
    "frog",
    "rock",
    "wasp",
    "goby",
    "eel",
    "ribbon",
    "bamboo",
    "whipray",
  ].includes(shape);
  const cryptic = [
    "ghost",
    "horse",
    "pipe",
    "frog",
    "rock",
    "wasp",
    "moth",
    "sole",
  ].includes(shape);
  const school = count >= 8;
  const fields = {
    ...record,
    shape,
    wings,
    nearFloor,
    // These weights control one group in Seasonal. They aren't real sighting rates.
    likelihood: offshore
      ? hunter && length < 0.8
        ? 0.24
        : 0.029
      : cryptic
        ? 0.121
        : school
          ? 0.67
          : nearFloor
            ? 0.23
            : 0.38,
    homeRadius: offshore
      ? Math.min(11, 3.8 + length * 2.08)
      : cryptic
        ? 0.53
        : nearFloor
          ? 0.83
          : school
            ? 3.3
            : 1.72,
    cruiseSpeed: offshore
      ? Math.min(1.08, 0.28 + length * 0.42)
      : cryptic
        ? 0.038
        : nearFloor
          ? 0.046 + 0.121 * length
          : school
            ? 0.278
            : 0.1 + 0.33 * length,
  };
  if (shape === "shark") {
    const { build, paint, spine } = reefShark(id);
    return reefResident({
      ...fields,
      build,
      paint,
      hovering: false,
      pursuit: true,
      period: 1 / spine.hz,
      spine: { ...leopard.spine, ...spine, size: length },
    });
  }
  const custom = outlines[shape];
  if (!custom) {
    const f = regionalFish({
      ...fields,
      shape,
      body,
      accent,
      mark,
      detail: detail[id],
      proportions: [1, 1],
      stroke: [0.085, 0.53],
    });
    if (id === "Heniochus monoceros")
      f.build = discFish("schoolingBanner", 0.265);
    if (id === "Sillago sihama") {
      f.build = discFish("rabbit", 0.09);
      f.gait[3] = 0.156;
    }
    f.shape = shape;
    return f;
  }
  const [build, x, y, r, mode, amplitude, span] = custom;
  const markings = livery(body, accent, mark, 1, 1, detail[id] || "");
  const eelDetail =
    mode === "eel"
      ? `
    color*=1.-.78*spot(.0015,abs(y+.004+.036*abs(x-.478)))*smoothstep(.407,.434,x);
    color*=1.-.87*spot(.0023,length((p.xy-vec2(.323,.002))*vec2(1.,.38)));
    if(x<.32 && abs(y)>.026)color*=.84+.087*cos(x*714.);
  `
      : "";
  const eye =
    shape === "sole"
      ? "if(y>0.)color=eye(color,(vec2(x,z)-vec2(.321,.067))/.021);"
      : (wings ? "if(z<.13)" : "") +
        `color=eye(color,(p.xy-vec2(${x},${y}))/${r});`;
  return reefResident({
    ...fields,
    build,
    hovering: !offshore,
    pursuit: offshore,
    tuna: shape === "tuna",
    period: wings
      ? 1.93 + length * 0.38
      : articulated
        ? 1.5
        : Math.min(1.64, 0.356 + 0.78 * length),
    ...(articulated
      ? {
          spine: {
            ...leopard.spine,
            size: length,
            hz: 0.65,
            flex: 0.82,
          },
        }
      : wings
        ? {}
        : { gait: [mode, amplitude, 0.52, span] }),
    paint:
      markings +
      eelDetail +
      (wings ? "if(y<-.003)color=ivory;if(x<-.253)color=ink;" : "") +
      eye,
  });
}

import * as T from "three";
import { generator } from "./terrain.js";

// Both the large wall and the smaller outcrops cutting through it use
// this projection. Warp each scale independently. A random texel offset
// on the grain coordinates can stretch a whole cup into a streak.
export const crustDetail = `
  uniform sampler2D microTile;
  vec3 grainCoords(vec3 p) {
    return p*1.09+.048*sin(p.yzx*4.39+p.zxy*2.67);
  }
  vec3 poreCoords(vec3 p) {
    return p*4.17+.103*sin(p.zxy*7.31+p.yzx*4.37);
  }
  // Projected grain size limits the rim contrast even at a glancing
  // angle. The occluded throat and its raised wall use the same sample
  // for pigment and height so sidelight tracks the edge of a pore.
  float rockSkin(inout vec3 pigment,vec4 grains,vec3 structure,vec3 tint,
                 float coverage,float footprint,float weight) {
    vec3 fine=structure-vec3(.5,.46,.5);
    float groove=fine.r-.73*fine.g+.38*fine.b;
    float scale=weight*(1.-smoothstep(.001,.008,footprint));
    float pocket=smoothstep(.045,.31,-groove);
    float crystal=smoothstep(.065,.35,groove);
    float worn=grains.g-128./255.;
    float shelf=grains.r+.33*worn;
    float spall=smoothstep(.085,.58,shelf);
    float notch=smoothstep(.08,.34,-worn);
    pigment*=1.+weight*(.41*spall-.51*notch)+scale*(.44*crystal-.52*pocket);
    float wall=grains.b;
    float rim=wall*smoothstep(.06,.62,wall);
    // Salt-white rims only survive on fresh exposed edges. The same
    // chipped mineral field stains the remaining shell down to the rock.
    float growth=weight*coverage;
    float fresh=smoothstep(-.13,.34,shelf+.24*fine.r-.12*pocket);
    vec3 lip=mix(tint,vec3(.73,.63,.44),.28+.45*fresh);
    vec3 stained=mix(pigment,lip,.15+.42*fresh);
    // Break the calcified rims with the finer stone field. Live edges
    // catch the lamp while the centre and the undercut remain in shade.
    float fluting=scale*clamp(fine.b-.9*fine.g,-.33,.33);
    float ridge=rim*(1.+fluting);
    float foot=smoothstep(.01,.19,wall)*(1.-smoothstep(.18,.42,wall));
    float throat=smoothstep(.06,.92,grains.a);
    pigment=mix(pigment,stained,min(1.,growth*ridge));
    pigment*=1.+growth*(.24*ridge-.42*foot-.81*throat);
    return growth*(.006*wall+.003*ridge-.0046*throat-.0012*foot)
      +weight*(.0029*shelf-.0015*notch)
      +scale*(.0021*groove-.00055*pocket);
  }
`;

// One periodic, packed height field for near shots. R and G describe
// shell grit (height and signed exposure). B and A hold calcified cups
// (height and the open centre). The virtual tile spans about 90 cm.
// Keep these features in world space so the light can move across them.
export function seabedGrains() {
  const n = 512;
  const bytes = new Uint8Array(n * n * 4);
  for (let i = 1; i < bytes.length; i += 4) bytes[i] = 128;
  const random = generator(113864);
  const { smoothstep } = T.MathUtils;
  for (let patch = 0; patch < 210; patch++) {
    const x = random() * n,
      y = random() * n;
    const attached = patch < 84;
    const scale = 0.48 + random() * 0.73;
    const count = attached ? 4 + 11 * random() : 22;
    const drift = random() * Math.PI * 2;
    const along = Math.cos(drift),
      across = Math.sin(drift);
    const width = (attached ? 18 : 36) * (0.45 + 0.74 * random());
    const wear = random();
    for (let j = 0; j < count; j++) {
      const size =
        scale *
        (attached ? 3.15 + random() ** 2.3 * 9.2 : 1.2 + random() ** 4 * 12);
      // Thin, curved ribbons of debris with denser pockets at the bend.
      const run = random() * 2 - 1;
      const du = (attached ? 29 : 54) * run;
      const dv = width * (random() * 2 - 1 + 0.73 * run * run);
      const u = x + du * along - dv * across;
      const v = y + du * across + dv * along;
      const angle =
        drift + run * 0.67 + (random() - 0.5) * (attached ? 5 : 2.4);
      const c = Math.cos(angle) / size,
        s = Math.sin(angle) / size;
      const stretch = attached ? 1 + random() * 0.49 : 1.2 + random() * 1.7;
      const tone = random();
      const skew = random() - 0.5;
      const chipDepth = wear * random();
      // Keep the finest ridges wider than two texels on the raised lip.
      const ribs = Math.min(
        4 + Math.floor(random() * 10),
        Math.floor((1.45 * size) / stretch),
      );
      const openingSize = 0.12 + random() * 0.28;
      const arch = !attached && size > 4 && random() < 0.54;
      const span = size * 1.33;
      for (let b = Math.ceil(v - span); b <= v + span; b++) {
        const row = (b & (n - 1)) * n;
        for (let a = Math.ceil(u - span); a <= u + span; a++) {
          const dx = (a - u) * c + (b - v) * s;
          const dy = ((b - v) * c - (a - u) * s) * stretch;
          const k = 4 * (row + (a & (n - 1)));
          if (attached) {
            const r2 = dx * dx + dy * dy;
            if (r2 > 1.71) continue;
            // A cup grows to one side of its base. The taller lip catches
            // light while a notch can wear through the opposite wall.
            const flutes = Math.cos(ribs * Math.atan2(dy, dx) + tone * 6 + r2);
            const edge = r2 * (1 + 0.13 * flutes + dx * 0.16);
            const outer = 1 - smoothstep(edge, 0.29, 1.13);
            const throat =
              (dx + 0.28 * skew) ** 2 + (dy - 0.09) ** 2 * (1.25 + 0.81 * skew);
            const opening =
              1 -
              smoothstep(
                throat * (1 + 0.12 * flutes),
                openingSize * 0.17,
                openingSize,
              );
            const bite = smoothstep(
              dx + 0.24 * flutes - dy * dy,
              1.24 - 1.36 * chipDepth,
              1.65 - 1.36 * chipDepth,
            );
            const wall =
              outer *
              (1 - opening) *
              (1 - bite) *
              (0.67 + 0.14 * tone + 0.12 * flutes + 0.055 * dy);
            if (wall + opening > (bytes[k + 2] + bytes[k + 3]) / 255) {
              bytes[k + 2] = Math.round(255 * wall);
              bytes[k + 3] = Math.round(255 * opening);
            }
          } else {
            // Thin arches have a broken edge and curving growth lines.
            // Smaller flakes soften into the sand before ribs are resolved.
            const arc = dy + (arch ? 0.81 : 0.24) * dx * dx - (arch ? 0.33 : 0);
            const edge = dx * dx + arc * arc * (1.14 + 0.38 * dx);
            if (edge > 1.56) continue;
            const fracture = dx + skew * dy + 0.13 * Math.abs(arc);
            const cut = arch
              ? smoothstep(fracture, 0.7 - chipDepth, 1.02 - chipDepth)
              : 0;
            const hollow = arch ? 1 - smoothstep(arc, -0.53, 0.02) : 0;
            const chip =
              (1 - smoothstep(edge, 0.33, 1)) * (1 - cut) * (1 - hollow);
            const groove = Math.sin(
              ribs * (arch ? arc : dx + 0.36 * dy * dy) + tone * 23,
            );
            const h = chip * (0.55 + 0.25 * tone + 0.18 * groove);
            const shade =
              (1 - smoothstep(edge, 0.57, 1.56)) * (1 - chip) * (1 - cut);
            const exposure =
              128 +
              Math.round(124 * (chip * (1.28 * tone - 0.42) - 0.85 * shade));
            // Preserve the deepest contact shadow where the empty
            // margins of two flakes overlap.
            const height = Math.round(255 * h);
            if (height > bytes[k]) {
              bytes[k] = height;
              bytes[k + 1] = exposure;
            } else if (!bytes[k])
              bytes[k + 1] = Math.min(bytes[k + 1], exposure);
          }
        }
      }
    }
  }
  const tile = new T.DataTexture(bytes, n, n);
  tile.wrapS = tile.wrapT = T.RepeatWrapping;
  tile.minFilter = T.LinearMipmapLinearFilter;
  tile.magFilter = T.LinearFilter;
  tile.generateMipmaps = true;
  tile.needsUpdate = true;
  return tile;
}

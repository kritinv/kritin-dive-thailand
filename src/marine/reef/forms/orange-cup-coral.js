import { Float32BufferAttribute } from "three";
import { colonyMesh } from "../colony-models.js";
import { TAU } from "../colony-math.js";

// Tubastraea-like colonies on shaded rock. Each feeding crown has a fixed
// home inside its own calyx. Only the soft parts retract, even at a seam
// between two detail levels. Distances and feeding phases are illustrative.
export function cupGeometry(detail) {
  const { sin, cos, sqrt } = Math;
  const motion = [];
  const geometry = colonyMesh((_, ring) => {
    const sides = [5, 8, 24][detail];
    for (let i = 0; i < (detail ? 12 : 8); i++) {
      const phase = i * 2.39996;
      const spread = 0.106 * sqrt(i);
      const radius = 0.074 + 0.012 * cos(phase * 2.27);
      const height = 0.192 - 0.24 * spread + 0.026 * sin(phase * 3.8);
      const x = cos(phase) * spread,
        z = sin(phase) * spread;
      const lip = (a) =>
        height + 0.014 * sin(3 * a + phase) + 0.004 * sin(7 * a - phase);
      let last;
      function level(t, width, light) {
        last = ring(
          sides,
          last,
          (a) => {
            const rib = cos(8 * a + phase) * 0.06 + sin(3 * a - phase) * 0.08;
            const r = radius * width * (1 + rib);
            const flare = 0.77 + 0.23 * Math.max(0, t);
            motion.push(0, 0, 0, 0);
            return [
              x * flare + r * cos(a),
              lip(a) * t,
              z * flare + r * sin(a),
              light * (1 + rib),
            ];
          },
          width === 0,
        );
      }
      level(-0.42, 1.6, 0.22);
      if (detail) level(0.51, 0.91, 0.69);
      if (detail === 2) level(0.87, 1.04, 0.83);
      level(1, 1, 1.12);
      if (detail) level(0.98, 0.76, 0.92);
      if (detail === 2) {
        level(0.76, 0.65, 0.44);
        level(0.73, 0.38, 0.99);
        level(0.81, 0.17, 1.47);
      }
      level(0.57, 0, 0.18);
      if (!detail) continue;

      // Two interleaved rows of tapering, slightly hooked feeding tentacles.
      // Their endpoints share a colour but differ in length and torsion.
      const count = detail === 2 ? 24 : 8;
      for (let j = 0; j < count; j++) {
        const inner = detail === 2 && j % 2;
        const angle = phase + (TAU * j) / count + 0.09 * sin(7.4 * j + phase);
        const ca = cos(angle),
          sa = sin(angle);
        const reach =
          radius * (inner ? 0.61 : 1.04) * (1 + 0.19 * sin(15.1 * angle));
        const length =
          radius * ((inner ? 1.43 : 1.13) + 0.28 * cos(3 * angle + phase));
        const stem = radius * (inner ? 0.38 : 0.65);
        const base = lip(angle) * 0.83;
        let strand;
        function whorl(t, width) {
          const r = stem + reach * t * (0.61 + 0.39 * t);
          const a = angle + 0.37 * t * t * sin(phase + 5 * angle);
          const h = length * t * (1.94 - 0.94 * t);
          strand = ring(
            detail === 2 ? 4 : 3,
            strand,
            (b) => {
              const w = radius * width;
              const dx = cos(a) * r,
                dz = sin(a) * r;
              // A fully withdrawn tip sits below the orange rim.
              motion.push(dx - ca * stem, h, dz - sa * stem, t);
              return [
                x + dx + w * cos(b),
                base + h,
                z + dz + w * sin(b),
                1.28 + t * 0.68,
              ];
            },
            !width,
          );
        }
        whorl(0, detail === 2 ? 0.124 : 0.28);
        if (detail === 2) {
          whorl(0.42, 0.096);
          whorl(0.76, 0.058);
          whorl(0.94, 0.031);
        }
        whorl(1, 0);
      }
    }
  }, detail);
  geometry.setAttribute("extension", new Float32BufferAttribute(motion, 4));
  return geometry;
}

// Animate in colony space. Keep a few open polyps in daylight. The
// current displaces exposed tips more strongly than their buried bases.
export function feedCups(shader, night) {
  shader.uniforms.cupNight = night;
  shader.vertexShader =
    "attribute vec4 extension; uniform float cupNight;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
    #include <begin_vertex>
    float seed=dot(instanceMatrix[3].xz,vec2(1.217,2.761));
    float cluster=dot(position.xz-extension.xz,vec2(4.5,6.3));
    float feeding=.06+.94*smoothstep(-.37,.91,sin(seed+cluster)+cupNight*1.91);
    float tip=extension.w*feeding;
    transformed-=extension.xyz*(1.-feeding);
    vec3 current=reefFlow*mat3(instanceMatrix);
    transformed.xz+=tip*tip*(.09*current.xz+.009*vec2(sin(reefTime+cluster),cos(1.2*reefTime+seed)));
    `,
    );
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <color_fragment>",
    `
    #include <color_fragment>
    float yellow=smoothstep(1.29,1.63,polypLight);
    diffuseColor.rgb*=mix(vec3(1.01,.69,.71),vec3(.94,2.68,5.4),yellow);
    `,
  );
}

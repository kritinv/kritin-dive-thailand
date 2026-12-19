import * as T from "three";

const { sin, cos, PI } = Math,
  tau = PI * 2;

// Each bell, its feeding tissues and all trailing threads share one indexed
// mesh. The instance scale is the relaxed bell diameter for the photo picker.
export function anatomy(model) {
  const { height, reach, threads, arms } = model;
  const position = [],
    uv = [],
    tissue = [],
    indices = [];
  function patch(part, phase, across, down, point) {
    const start = position.length / 3;
    for (let j = 0; j <= down; j++) {
      for (let i = 0; i <= across; i++) {
        const u = i / across,
          v = j / down;
        const p = point(u, v);
        position.push(...p);
        uv.push(u, v);
        tissue.push(part, phase);
        if (i && j) {
          const k = start + j * (across + 1) + i;
          indices.push(
            k - across - 2,
            k - 1,
            k,
            k - across - 2,
            k,
            k - across - 1,
          );
        }
      }
    }
  }
  function polar(a, r, y, side = 0) {
    return [r * cos(a) - side * sin(a), y, r * sin(a) + side * cos(a)];
  }
  // A folded four-sided manubrium or the hollow central stalk inside
  // the umbrella. The upper end sits well inside the clear outer tissue.
  patch(4, 0, 48, 13, (u, t) => {
    const a = u * tau;
    const r =
      (model.stalkWidth?.(t) ?? 0.122) +
      0.035 * sin(PI * t) +
      cos(4 * a) * (0.023 + 0.017 * t);
    return polar(a, r, height * (0.74 - 0.86 * t) - (model.lips?.(a) ?? 0) * t);
  });

  model.organs?.(patch, polar);
  if (threads) {
    const {
      groups,
      perGroup,
      spread,
      base,
      start,
      thickness,
      sides = 3,
      steps = 40,
      flatness = 1,
    } = threads;
    for (let i = 0; i < groups; i++) {
      const sector = (tau * (i + 0.5)) / groups;

      threads.pedalia?.(patch, polar, sector);
      for (let j = 0; j < perGroup; j++) {
        const f = j / (perGroup - 1) - 0.5;
        const phase = (i * perGroup + j) * 2.39996;
        const len = reach * (0.795 + 0.205 * sin(phase * 1.78));

        const a = sector + f * spread;
        const stem = base(f);
        patch(2, phase, sides, steps, (u, t) => {
          const radius = thickness * (1 - 0.79 * t);
          const ripple = sin(t * 16 + phase) * 0.034 * t;
          const r = stem + 0.08 * sin(t * 6 + phase) * t + ripple;
          return polar(
            a,
            r + radius * cos(tau * u),
            start - t * len,
            0.158 * t * sin(t * 5 + phase) + radius * sin(tau * u) * flatness,
          );
        });
      }
    }
  }

  if (arms) {
    const {
      count,
      length,
      fins,
      rows = 96,
      folds = 13,
      radiusAt,
      widthScale = 0.182,
    } = arms;
    for (let arm = 0; arm < count; arm++) {
      const a = (tau * arm) / count;

      const extent = length * (1 + 0.109 * sin(a * 3 + 1));
      // Pleated oral tissue. Ripples grow towards each free edge, while
      // the three fins of each spotted jelly arm meet along a single stalk.

      for (let leaf = 0; leaf < fins; leaf++) {
        patch(1, a, 7, rows, (u, t) => {
          const angle = a + sin(4 * t + a) * 0.28;
          const fold = t * folds * PI + 2.8 * u + a * 2;
          const waviness = sin(fold) + 0.19 * sin(fold * 2.14 + 2 * u);
          const flow =
            (leaf * tau) / fins +
            t * 4.41 +
            0.62 * sin(6 * t + a) +
            u * waviness * 0.42;

          const radius = radiusAt?.(t) ?? 0.086 + 0.085 * sin(t * PI);
          const width =
            u *
            widthScale *
            (0.16 + Math.pow(sin(t * PI), 0.57)) *
            (1 + 0.14 * waviness);
          return polar(
            angle,
            radius + width * cos(flow),
            0.077 - extent * t + u * u * waviness * 0.017,
            width * sin(flow),
          );
        });
      }

      arms.tip?.(patch, polar, a, extent);
    }
  }
  // The scalloped outer bell is drawn last, allowing the inner structures
  // to show through its low-opacity crown and denser edge.

  patch(0, 0, model.segments ?? 192, 22, (u, t) => {
    const a = tau * u;
    if (model.bell) return model.bell(polar, a, t, height);
    const scallop = 0.5 - 0.5 * cos(a * (model.scallops ?? 32));
    const lobe = cos(a * 8);
    const angle = 1.69 * t;
    const radius =
      0.5 *
      sin(angle) *
      (1 + 0.016 * lobe * t ** 3 - 0.016 * scallop * t ** 13);
    return polar(
      a,
      radius,
      height * cos(angle) + t ** 7 * (0.009 * lobe - 0.016 * scallop),
    );
  });
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("tissue", new T.Float32BufferAttribute(tissue, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

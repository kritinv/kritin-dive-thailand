const { sin, cos, max, min } = Math;

// A shaded foot gives way to a thin lamina. Trace its underside outwards,
// roll over the growing margin and follow the same folds back to the cup.
export function plateCoral(detail, ring) {
  // Allocate more vertices to each growing edge than to the sheltered
  // undersides. Pale margins follow the uneven bays around each shelf.
  const segments = [11, 24, 64][detail];
  const overhangs = [];
  for (let i = 0; i < (detail ? 6 : 4); i++) {
    const a = i * 2.4 + 0.17 * sin(i * 5);
    const radius = i === 0 ? 0.423 : 0.3 + 0.063 * cos(i * 4);
    const drift = i === 0 ? 0 : 0.302 + 0.037 * sin(3.86 * i);
    const height = 0.32 - 0.042 * i;
    const hinge = 0.69 + i * 1.72;
    const cx = cos(a) * drift;
    const cz = sin(a) * drift;
    let last;
    function layer(r, offset, shade, foot = false) {
      last = ring(
        segments,
        last,
        (t) => {
          const fan = t - a;
          // The same bay cuts into both faces. Neighbouring lobes curl
          // independently, away from the crowded side of the colony.
          const cleft =
            max(0, cos(2 * t - 1.97 - hinge + 0.39 * sin(5 * t))) ** 7;
          const notch = max(0, cos(3 * t + i + 0.87 * sin(t * 4))) ** 7;
          const flute = sin(9 * t + a + 1.09 * sin(3 * t + hinge) + 0.37 * r);
          // Fine ridges radiate across the two faces of each fold and fade
          // before its translucent growing edge. Keep the same broad folds
          // at every distance so the shelves don't jump as the diver turns.
          const rib =
            detail === 2
              ? max(0, cos(23 * t + 1.9 * flute + hinge + 1.17 * r)) ** 2
              : 0;
          const pleat = sin(4 * t + hinge + 1.3 * r + 0.7 * sin(2 * fan));
          const lobe = cos(2 * fan + 0.41) + 0.38 * cos(4 * t - 0.69);
          const folds =
            0.039 * sin(3 * t + 2 * a + 0.64 * r) +
            0.016 * cos(6 * t - a + r) +
            0.049 * cos(fan) +
            0.028 * r * sin(2 * t + hinge) * (1 - cleft);
          const lip =
            0.019 * flute +
            0.007 * sin(17 * t + i) -
            0.026 * notch -
            0.032 * cleft;
          const width =
            r *
            radius *
            (1 +
              0.107 * lobe +
              0.081 * sin(t * 5 + a) +
              0.04 * cos(t * 8 - a) -
              0.171 * notch +
              0.021 * sin(13 * t + a) +
              0.059 * cos(fan) -
              0.209 * cleft +
              r * r * 0.038 * flute);
          const rise =
            0.083 * r * r +
            r * folds +
            r ** 4 * lip +
            r * r * (0.026 * pleat + 0.008 * rib);
          // Each leaf grows out from the colony's common footing. The
          // overlying shelves cast a soft, fixed shadow over the inner face.
          const spread = foot ? 0.29 : 0.8 + 0.2 * r;
          const x = cx * spread + width * cos(t);
          const z = cz * spread + width * sin(t);
          let open = 1;
          for (const shelf of overhangs) {
            const d2 = (x - shelf.x) ** 2 + (z - shelf.z) ** 2;
            open = min(open, 0.46 + 0.54 * min(1, d2 * shelf.invRadius2));
          }
          // Pale active edges fade to darker pigment inside the clefts.
          const rim = r ** 4 * (0.14 * flute - 0.36 * cleft - 0.18 * notch);
          return [
            x,
            height + rise + offset,
            z,
            open *
              shade *
              (0.96 +
                0.094 * cos(t * 8 + i) +
                rim +
                r * (0.19 * pleat + 0.31 * rib)),
          ];
        },
        r === 0,
      );
    }
    layer(0.15, -height - 0.075, 0.16, true);
    if (detail) layer(0.37, -0.054, 0.32);
    if (detail === 2) layer(0.78, -0.022, 0.49);
    if (detail) layer(0.965, -0.016, 0.72);
    layer(1, -0.005, 2.28);
    if (detail === 2) layer(0.972, 0.002, 2.09);
    if (detail) layer(0.903, 0, 1.07);
    if (detail === 2) {
      layer(0.74, 0, 0.94);
      layer(0.46, 0, 0.72);
    }
    layer(0, 0, 0.39);
    overhangs.push({ x: cx, z: cz, invRadius2: 1 / (radius * radius) });
  }
}

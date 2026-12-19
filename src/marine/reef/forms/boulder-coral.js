export function boulderCoral(detail, ring) {
  const n = [9, 19, 39][detail];
  const steps = [4, 7, 13][detail];
  let last;
  for (let j = 0; j <= steps; j++) {
    const beta = (j / steps) * 1.92 - 0.35;
    last = ring(
      n,
      last,
      (a) => {
        const r =
          (0.48 +
            0.042 * Math.sin(a * 5 + beta * 2) +
            0.03 * Math.cos(11 * a - beta * 4)) *
          Math.cos(beta);
        const h =
          0.106 + 0.474 * Math.sin(beta) + 0.07 * r * Math.sin(7 * a - beta);
        return [
          r * Math.cos(a),
          h,
          r * Math.sin(a),
          0.59 + 0.7 * Math.sin(beta) + 0.12 * Math.cos(11 * a + beta * 3),
        ];
      },
      j === steps,
    );
  }
}

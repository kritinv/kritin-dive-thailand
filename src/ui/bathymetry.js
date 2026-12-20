// Interpolate the level sets of the same depth grid used for relief.
// Use the cell centre to disambiguate saddles instead of connecting
// diagonally opposite hilltops. Coordinates are in grid pixels.
export function contours(depths, width, step, emit) {
  for (let y = 0; y + 1 < depths.length / width; y++)
    for (let x = 0; x < width - 1; x++) {
      const i = y * width + x;
      const a = depths[i],
        b = depths[i + 1],
        c = depths[i + width + 1],
        d = depths[i + width];
      const high = Math.max(a, b, c, d);
      for (
        let h = Math.max(0, step * Math.ceil(Math.min(a, b, c, d) / step));
        h < high;
        h += step
      ) {
        const top = a > h !== b > h,
          right = b > h !== c > h;
        const bottom = d > h !== c > h,
          left = a > h !== d > h;
        const t = x + (h - a) / (b - a),
          r = y + (h - b) / (c - b);
        const u = x + (h - d) / (c - d),
          l = y + (h - a) / (d - a);
        if (top && right && bottom && left) {
          if (a > h === a + b + c + d > h * 4) {
            emit(h, t, y, x + 1, r);
            emit(h, x, l, u, y + 1);
          } else {
            emit(h, t, y, x, l);
            emit(h, x + 1, r, u, y + 1);
          }
        } else if (top) {
          if (bottom) emit(h, t, y, u, y + 1);
          else if (right) emit(h, t, y, x + 1, r);
          else emit(h, t, y, x, l);
        } else if (right) {
          if (left) emit(h, x, l, x + 1, r);
          else emit(h, x + 1, r, u, y + 1);
        } else if (left) emit(h, x, l, u, y + 1);
      }
    }
}

export function drawIsobaths(ctx, depths, n, rotation = 0) {
  const segments = new Map();
  contours(depths, n, 2, (h, x, y, u, v) => {
    if (!segments.has(h)) segments.set(h, []);
    // The samples sit at pixel centres in the relief bitmap.
    segments.get(h).push(x + 0.5, y + 0.5, u + 0.5, v + 0.5);
  });
  ctx.save();
  ctx.lineCap = "round";
  const labels = [];
  for (const [depth, path] of segments) {
    const major = depth % 10 === 0;
    ctx.beginPath();
    let best = null,
      minCost = Infinity;
    for (let j = 0; j < path.length; j += 4) {
      const x = path[j],
        y = path[j + 1];
      ctx.moveTo(x, y);
      ctx.lineTo(path[j + 2], path[j + 3]);
      if (!major || path.length < 150 || depth === 0) continue;
      const r = Math.hypot(x - n / 2, y - n / 2);
      if (
        r > n * 0.45 ||
        r < n * 0.14 ||
        labels.some((p) => Math.hypot(p.x - x, p.y - y) < 58)
      )
        continue;
      const cost = Math.abs(r - n * 0.34) + Math.abs(y - n * 0.58) * 0.36;
      if (cost < minCost) {
        best = { x, y, depth };
        minCost = cost;
      }
    }
    ctx.strokeStyle = major ? "#b0f7ecbb" : "#98e7e577";
    ctx.lineWidth = major ? 2.65 : 1.25;
    ctx.stroke();
    if (best) labels.push(best);
  }
  ctx.font = "700 18px Manrope, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#093746";
  ctx.fillStyle = "#dafff9";
  for (const { x, y, depth } of labels) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.strokeText(depth, 0, 0);
    ctx.fillText(depth, 0, 0);
    ctx.restore();
  }
  ctx.restore();
  let paths;
  return (g, scale) => {
    if (!paths) {
      paths = [new Path2D(), new Path2D()];
      for (const [depth, segmentsAtDepth] of segments) {
        const path = paths[depth % 10 === 0 ? 1 : 0];
        for (let i = 0; i < segmentsAtDepth.length; i += 4) {
          path.moveTo(segmentsAtDepth[i], segmentsAtDepth[i + 1]);
          path.lineTo(segmentsAtDepth[i + 2], segmentsAtDepth[i + 3]);
        }
      }
    }
    g.save();
    g.lineCap = "round";
    g.strokeStyle = "#9eead75e";
    g.lineWidth = 0.8 / scale;
    g.stroke(paths[0]);
    g.strokeStyle = "#bdfff7a8";
    g.lineWidth = 1.45 / scale;
    g.stroke(paths[1]);
    g.font = "700 11px Manrope,sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#d7fff6";
    g.strokeStyle = "#093746";
    g.lineWidth = 3;
    for (const { x, y, depth } of labels) {
      g.save();
      g.translate(x, y);
      g.rotate(rotation);
      g.scale(1 / scale, 1 / scale);
      g.strokeText(depth + " m", 0, 0);
      g.fillText(depth + " m", 0, 0);
      g.restore();
    }
    g.restore();
  };
}

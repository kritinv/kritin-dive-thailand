import { drawIsobaths } from "./bathymetry.js";
import { routes } from "../sites/routes.js";
import {
  lineFoot,
  approach,
  chartOffset,
  secondaryBuoy,
} from "../sites/approach.js";
import { extraViews } from "../sites/views.js";
const TAU = Math.PI * 2;
const accent = "#91f0dc";
const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const hud = document.querySelector("#hud");
const compass = document.querySelector("#compass").getContext("2d");
const radar = document.querySelector("#radar").getContext("2d");

let paintedHeading;
let fontRevision = 0;
function invalidateLettering() {
  paintedHeading = undefined;
  fontRevision++;
}
document.fonts?.ready.then(invalidateLettering);
document.fonts?.addEventListener?.("loadingdone", invalidateLettering);
export function drawCompass(angle, site) {
  angle += chartOffset(site);
  if (hud?.hidden || angle === paintedHeading) return;
  paintedHeading = angle;
  const g = compass;
  g.clearRect(0, 0, 620, 118);
  g.save();
  g.translate(310, 8);
  g.font = "650 18px Manrope,sans-serif";
  g.textAlign = "center";
  g.shadowColor = "#001826";
  g.shadowBlur = 6;
  for (let i = Math.floor(angle / 5) * 5 - 50; i <= angle + 50; i += 5) {
    const x = (i - angle) * 6;
    g.globalAlpha = Math.max(0, 1 - (x / 305) ** 2);
    const v = ((i % 360) + 360) % 360;
    const cardinal = directions[v / 45];
    g.fillStyle = cardinal ? accent : "#fff";
    g.fillRect(x - 1, 45, 2, cardinal ? 22 : v % 15 ? 9 : 15);
    if (v % 15 === 0) g.fillText(cardinal || v, x, 30);
  }
  g.globalAlpha = 1;
  g.fillStyle = accent;
  g.beginPath();
  g.moveTo(-9, 94);
  g.lineTo(0, 78);
  g.lineTo(9, 94);
  g.fill();
  g.restore();
}

// The local chart has several locations stacked at different depths. Give
// each badge space and use its drawn position for hit testing.
function chartMarkers(site, special, k, eye, lead, offset) {
  // Project the anchors before separating badges. Text and hit testing stay
  // in screen coordinates even when the local ridge runs diagonally.
  const u = Math.cos(offset) * k,
    v = Math.sin(offset) * k;
  const project = (x, z) => [u * x - v * z, v * x + u * z];
  const occupied = [project(eye.x, eye.z), project(...site.boat)];
  if (lead) occupied.push(project(lead.x, lead.z));
  const markers = [];
  function place(i, x, z, color) {
    const [anchorX, anchorZ] = project(x, z);
    let px = anchorX,
      pz = anchorZ;
    search: for (let r = 0; r <= 110; r += 11) {
      const count = r ? 24 : 1;
      for (let j = 0; j < count; j++) {
        const angle = (j * TAU) / count - Math.PI / 2;
        px = anchorX + r * Math.cos(angle);
        pz = anchorZ + r * Math.sin(angle);
        if (Math.hypot(px, pz) > 128) continue;
        if (occupied.every(([a, b]) => Math.hypot(px - a, pz - b) >= 21.9))
          break search;
      }
    }
    occupied.push([px, pz]);
    markers.push({ i, x: px, z: pz, anchorX, anchorZ, color });
  }
  site.points.forEach(([, x, , z], i) => place(i, x, z));
  if (special) place(5, special[1], special[3], "#ffab79");
  extraViews(site).forEach(([, x, , z], n) => place(6 + n, x, z, "#ffab79"));
  place(-1, site.spawn[0], site.spawn[2], "#81e4cf");
  return markers;
}

export function makeChart(site, floor, special, lead, contacts) {
  const offset = (chartOffset(site) * Math.PI) / 180;
  const layer = document.createElement("canvas"),
    n = 640;
  layer.width = layer.height = n;
  const ctx = layer.getContext("2d");
  const depths = new Float32Array(n * n);
  const image = ctx.createImageData(n, n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = site.radius * ((i * 2) / n - 1),
        z = site.radius * ((j * 2) / n - 1);
      const depth = -floor(x, z);
      depths[j * n + i] = depth;
      const light = Math.max(0, 1 - depth / site.maxDepth);
      const relief = Math.tanh(
        (floor(x - 0.7, z - 0.7) - floor(x + 0.7, z + 0.7)) * 0.68,
      );
      const shade = Math.max(0, Math.min(1, (light + relief * 0.27) * 0.93));
      const k = (j * n + i) * 4;
      // Use the simulated waterline and slope to separate exposed limestone,
      // shallow terraces and sand at the bottom of the chart.
      const l = depth <= 0;
      const highlight = Math.pow(shade, 3);
      image.data[k] = l ? 117 + 49 * relief : 7 + 112 * highlight;
      image.data[k + 1] = l ? 141 + 49 * relief : 45 + 157 * shade;
      image.data[k + 2] = l
        ? 104 + 35 * relief
        : 70 + 133 * shade - 37 * highlight;
      image.data[k + 3] = 235;
    }
  ctx.putImageData(image, 0, 0);
  ctx.save();
  ctx.translate(n / 2, n / 2);
  ctx.scale(n / (2 * site.radius), n / (2 * site.radius));
  ctx.fillStyle = "#619caa";
  ctx.strokeStyle = "#d4faff99";
  ctx.lineWidth = 0.45;
  if (site.index === 9) {
    ctx.beginPath();
    ctx.moveTo(-12, 42);
    ctx.lineTo(-12, -32);
    ctx.lineTo(0, -43);
    ctx.lineTo(12, -32);
    ctx.lineTo(12, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeRect(-9, -25, 18, 55);
  }
  if (site.index === 10 || site.index === 11 || site.index === 40) {
    const [w, l] =
      site.index === 10 ? [15, 100] : site.index === 40 ? [6, 68] : [7, 49];
    ctx.fillRect(-w / 2, -l / 2, w, l);
    ctx.strokeRect(-w / 2, -l / 2, w, l);
    ctx.strokeRect(-w * 0.33, -l * 0.36, w * 0.66, l * 0.29);
  }
  if (site.index === 3) {
    for (const [x, z, rx, rz] of [
      [-13, 0, 11, 18],
      [12, 6, 9, 13],
      [28, -6, 6, 12],
      [0, -15, 14, 5],
    ]) {
      ctx.beginPath();
      ctx.ellipse(x, z, rx, rz, 0.3, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
  }
  if (site.index === 7) ctx.strokeRect(-19, -9, 6, 6);
  if (site.index === 45) {
    // The bathymetry is the seabed beneath the arch. Trace the exposed
    // waterlines separately from the two solid meshes at Los Islotes.
    ctx.save();
    ctx.fillStyle = "#946754";
    ctx.strokeStyle = "#f3d8bd";
    ctx.beginPath();
    ctx.moveTo(-76, -6);
    ctx.lineTo(-58, -9);
    ctx.lineTo(-48, -7);
    ctx.lineTo(-37, -8.5);
    ctx.lineTo(-26, -6.5);
    ctx.bezierCurveTo(-7, -11, 1, 3, -12, 9.5);
    ctx.lineTo(-34, 8.5);
    ctx.lineTo(-48, 6);
    ctx.lineTo(-59, 9);
    ctx.lineTo(-76, 3);
    ctx.closePath();
    ctx.moveTo(8, -3);
    ctx.lineTo(11, -7);
    ctx.lineTo(36, -7.5);
    ctx.bezierCurveTo(57, -11, 59, -5, 56, 7);
    ctx.lineTo(38, 8);
    ctx.lineTo(28, 7);
    ctx.lineTo(14, 9.5);
    ctx.lineTo(8, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Dashed sides show the submerged passage, closed to boats.
    ctx.fillStyle = "#174a55";
    ctx.fillRect(25, -7.3, 6, 14.5);
    ctx.strokeStyle = "#bcfff6";
    ctx.setLineDash([1.4, 1.1]);
    ctx.strokeRect(25, -7.3, 6, 14.5);
    ctx.restore();
  }

  ctx.restore();
  // Preserve the shaded relief separately. The full map draws the contour
  // paths at screen resolution, while the small dial uses a cached bitmap.
  const reliefLayer = document.createElement("canvas");
  reliefLayer.width = reliefLayer.height = n;
  reliefLayer.getContext("2d").drawImage(layer, 0, 0);
  const drawDepths = drawIsobaths(ctx, depths, n, -offset);
  function begin(g, scale) {
    g.save();
    g.scale(scale, scale);
    g.clearRect(0, 0, 344, 344);
    g.translate(172, 172);
  }
  function circle(g, x, y, r, stroke, fill) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.closePath();
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.stroke();
    }
  }

  function background(g, extent, k, target) {
    g.lineWidth = 2;
    circle(g, 0, 0, 170, "#cfffff88", "#01162790");
    circle(g, 0, 0, 136, "#b6fff444");
    g.save();
    g.clip();
    const chartRadius = (136 * site.radius) / extent;
    g.save();
    g.rotate(offset);
    g.drawImage(
      layer,
      -chartRadius,
      -chartRadius,
      chartRadius * 2,
      chartRadius * 2,
    );
    g.restore();
    g.strokeStyle = "#cbffee2b";
    for (let i = -120; i < 136; i += 40) {
      g.beginPath();
      g.moveTo(-136, i);
      g.lineTo(136, i);
      g.moveTo(i, -136);
      g.lineTo(i, 136);
      g.stroke();
    }
    g.rotate(offset);
    if (target) {
      g.save();
      g.strokeStyle = "#8df6da";
      g.setLineDash([3, 3]);
      g.lineWidth = 1.35;
      const [x, z] = approach(site);
      g.beginPath();
      g.moveTo(x * k, z * k);
      for (const id of routes[site.index].order) {
        const [, a, , b] = site.points[id];
        g.lineTo(a * k, b * k);
      }
      g.stroke();
      g.restore();
    }
    if (lineFoot(site)) {
      const [x, z] = approach(site);
      circle(g, x * k, z * k, 4.4, "#151f2c", "#ffb26e");
      const second = secondaryBuoy(site);
      if (second)
        circle(g, second[0] * k, second[1] * k, 4.4, "#151f2c", "#ffb26e");
    }
    g.restore();
  }
  function dial(g) {
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (let i = 0; i < 60; i++) {
      g.save();
      g.rotate((i * TAU) / 60);
      g.fillStyle = "#cefff688";
      if (i % 15 !== 0) g.fillRect(-1, -161, 2, i % 5 ? 6 : 12);
      g.restore();
    }
    g.font = "650 18px Manrope,sans-serif";
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i ? "#d5f5f5" : "#fff";
      g.fillText(
        "NESW"[i],
        Math.sin((i * TAU) / 4) * 153,
        -Math.cos((i * TAU) / 4) * 153,
      );
    }
  }

  // Cache at native resolution. The dial sits outside the beam's
  // 136-unit clip, so it can be painted together with the seabed.
  const base = document.createElement("canvas");
  const fixed = base.getContext("2d");
  let baseExtent, baseFonts, lastGuideX, lastGuideZ;
  let lastX, lastZ, lastHeading, lastBoatX, lastBoatZ, lastYaw, lastSpots;
  let fish = [],
    nextSweep = 0;
  const chart = (eye, heading, found, target = null, showFish = true) => {
    if (!target && hud?.hidden) return;
    const g = target ? target.getContext("2d") : radar;
    const size = g.canvas.width,
      scale = size / 344;
    const extent = Math.max(
      site.index === 40 && target ? 151 : site.radius,
      Math.hypot(eye.x, eye.z) * 1.08,
      Math.hypot(...site.boat) * 1.08,
    );
    site.chartExtent = extent;
    const k = 136 / extent;
    const now = performance.now();
    const sweep = contacts && (target || now >= nextSweep);
    if (sweep) {
      fish = contacts();
      nextSweep = now + 300;
    }
    if (target) {
      // Draw the full chart directly at its own resolution. Its marker
      // coordinates must always be recomputed for menu hit testing.
      begin(g, scale);
      background(g, extent, k, target);
    } else {
      const [bx, bz] = site.boat;
      const yaw = site.boatHeading || 0;
      let spots = 0;
      for (let i = 0; i < site.points.length; i++)
        if (found.has(i)) spots |= 1 << i;
      if (
        base.width !== size ||
        baseExtent !== extent ||
        baseFonts !== fontRevision
      ) {
        if (base.width !== size || base.height !== size)
          base.width = base.height = size;
        begin(fixed, scale);
        background(fixed, extent, k, null);
        dial(fixed);
        fixed.restore();
        baseExtent = extent;
        baseFonts = fontRevision;
      } else if (
        !sweep &&
        lastGuideX === lead?.x &&
        lastGuideZ === lead?.z &&
        lastX === eye.x &&
        lastZ === eye.z &&
        lastHeading === heading &&
        lastBoatX === bx &&
        lastBoatZ === bz &&
        lastYaw === yaw &&
        lastSpots === spots
      )
        return;
      lastGuideX = lead?.x;
      lastGuideZ = lead?.z;
      lastX = eye.x;
      lastZ = eye.z;
      lastHeading = heading;
      lastBoatX = bx;
      lastBoatZ = bz;
      lastYaw = yaw;
      lastSpots = spots;
      g.clearRect(0, 0, size, size);
      g.drawImage(base, 0, 0);
      g.save();
      g.scale(scale, scale);
      g.translate(172, 172);
      g.lineWidth = 2;
    }
    g.save();
    circle(g, 0, 0, 136);
    g.clip();
    g.save();
    g.rotate(offset);
    g.translate(eye.x * k, eye.z * k);
    g.rotate(heading);
    const beam = g.createRadialGradient(0, 0, 0, 0, 0, 87);
    beam.addColorStop(0, "#ffde6fee");
    beam.addColorStop(1, "#ffe57500");
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, 87, -2.33, -0.81);
    g.fillStyle = beam;
    g.fill();
    g.restore();
    g.restore();
    if (target) dial(g);
    const markers = target
      ? chartMarkers(site, special, k, eye, lead, offset)
      : null;
    // Plot at most one contact per readable patch. Keep glyphs at their
    // actual lane centres instead of displacing them over a solid reef.
    if (showFish && fish.length) {
      const u = Math.cos(offset) * k,
        v = Math.sin(offset) * k;
      const occupied = target ? markers.slice() : [];
      for (const [a, b] of [
        site.boat,
        [eye.x, eye.z],
        ...(lead ? [[lead.x, lead.z]] : []),
        approach(site),
        secondaryBuoy(site),
      ].filter(Boolean))
        occupied.push({ x: a * u - b * v, z: a * v + b * u });
      const gap = target ? 16 : 24;
      let displayed = 0;
      for (const contact of fish) {
        const x = contact.x * u - contact.z * v,
          z = contact.x * v + contact.z * u;
        if (
          Math.hypot(x, z) > 129 ||
          occupied.some((p) => Math.hypot(x - p.x, z - p.z) < gap)
        )
          continue;
        const dot = { x, z, contact };
        occupied.push(dot);
        if (target) {
          markers.push(dot);
          g.save();
          g.translate(x, z);
          g.fillStyle = "#ffb59f";
          g.strokeStyle = "#2a1e26";
          g.lineWidth = 1.25;
          g.beginPath();
          g.moveTo(-3.5, 0);
          g.lineTo(-7, -3.6);
          g.lineTo(-7, 3.6);
          g.closePath();
          g.moveTo(-4, 0);
          g.quadraticCurveTo(1, -6.5, 7, 0);
          g.quadraticCurveTo(1, 6.5, -4, 0);
          g.closePath();
          g.stroke();
          g.fill();
          circle(g, 3.5, -0.5, 0.85, null, "#332028");
          g.restore();
        } else circle(g, x, z, 3.7, "#402c35", "#ffb59f");
        if (++displayed >= (target ? 28 : 12)) break;
      }
    }
    if (target) {
      for (const { x, z, anchorX, anchorZ, color, contact } of markers) {
        if (contact) continue;
        if (x === anchorX && z === anchorZ) continue;
        g.beginPath();
        g.moveTo(anchorX, anchorZ);
        g.lineTo(x, z);
        g.strokeStyle = "#051b25";
        g.lineWidth = 2.6;
        g.stroke();
        g.strokeStyle = color || "#effafa";
        g.lineWidth = 1;
        g.stroke();
        circle(g, anchorX, anchorZ, 2, "#051b25", color || "#effafa");
      }
      g.lineWidth = 1.5;
      for (const { i, x, z, color, contact } of markers) {
        if (contact) continue;
        circle(
          g,
          x,
          z,
          9,
          "#051b25",
          color || (found.has(i) ? accent : "#f2faff"),
        );
        g.font = "700 12px Manrope,sans-serif";
        g.fillStyle = "#001e29";
        g.fillText(i + 1, x, z + 0.25);
      }
    } else {
      g.save();
      g.rotate(offset);
      site.points.forEach(([, x, , z], i) =>
        circle(
          g,
          x * k,
          z * k,
          6,
          "#051b25",
          found.has(i) ? accent : "#f2faff",
        ),
      );
      g.restore();
    }
    g.rotate(offset);
    if (site.boat) {
      const [bx, bz] = site.boat;
      g.save();
      g.translate(bx * k, bz * k);
      g.rotate(site.boatHeading || 0);
      g.fillStyle = "#89f4f2";
      g.strokeStyle = "#0a3540";
      g.beginPath();
      g.moveTo(0, -9);
      g.lineTo(5, -4);
      g.lineTo(5, 8);
      g.lineTo(-5, 8);
      g.lineTo(-5, -4);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }
    if (lead) {
      const x = lead.x * k,
        z = lead.z * k;
      const r = target ? 7 : 9;
      g.save();
      g.translate(x, z);
      if (Math.hypot((lead.x - eye.x) * k, (lead.z - eye.z) * k) < 16)
        circle(g, 0, 0, 15, "#ffda66");
      g.beginPath();
      g.moveTo(0, -r);
      g.lineTo(r, 0);
      g.lineTo(0, r);
      g.lineTo(-r, 0);
      g.closePath();
      g.strokeStyle = "#3e2a00";
      g.lineWidth = 2.2;
      g.stroke();
      g.fillStyle = "#ffda66";
      g.fill();
      g.restore();
    }
    g.translate(eye.x * k, eye.z * k);
    g.rotate(heading);
    g.fillStyle = "#fff";
    g.strokeStyle = "#134453";
    g.beginPath();
    g.moveTo(0, -15);
    g.lineTo(10, 10);
    g.lineTo(0, 6);
    g.lineTo(-10, 10);
    g.closePath();
    g.stroke();
    g.fill();
    g.restore();
    return markers;
  };
  chart.map = { site, layer: reliefLayer, drawDepths, special, lead, contacts };
  return chart;
}

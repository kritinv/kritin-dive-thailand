import {
  chartOffset,
  approach,
  secondaryBuoy,
  buoyTop,
  extraLineFeet,
  lineFoot,
} from "../sites/approach.js";
import { extraViews } from "../sites/views.js";

const tau = Math.PI * 2;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

// The camera stores its centre in east/south metres, independent of the
// aspect ratio, device pixel ratio and rotation of the site's local axes.
export function mapCamera(site, chartRadius = site.radius) {
  const limit = Math.max(chartRadius, site.radius, site.chartExtent || 0);
  let cx = 0,
    cz = 0,
    k = 1,
    w = 1,
    h = 1,
    base = 1;
  const angle = (chartOffset(site) * Math.PI) / 180;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const north = (x, z) => [c * x - s * z, s * x + c * z];
  function project(x, z) {
    const [a, b] = north(x, z);
    return { x: w / 2 + (a - cx) * k, z: h / 2 + (b - cz) * k };
  }
  function inverse(px, pz) {
    const a = (px - w / 2) / k + cx,
      b = (pz - h / 2) / k + cz;
    return { x: c * a + s * b, z: c * b - s * a };
  }
  function constrain() {
    cx = clamp(cx, -limit, limit);
    cz = clamp(cz, -limit, limit);
  }
  function fit(points) {
    const positions = points.map((p) => north(...p));
    const xs = positions.map((p) => p[0]),
      zs = positions.map((p) => p[1]);
    const minX = Math.min(...xs),
      maxX = Math.max(...xs),
      minZ = Math.min(...zs),
      maxZ = Math.max(...zs);
    cx = (minX + maxX) / 2;
    cz = (minZ + maxZ) / 2;
    k = clamp(
      Math.min(
        (w * 0.69) / Math.max(30, maxX - minX),
        (h * 0.61) / Math.max(30, maxZ - minZ),
      ),
      base,
      base * 14,
    );
  }
  return {
    project,
    inverse,
    fit,
    angle,
    get width() {
      return w;
    },
    get height() {
      return h;
    },
    get scale() {
      return k;
    },
    resize(width, height) {
      w = width;
      h = height;
      base = Math.min(w, h) / (2 * limit);
      k = clamp(k, base * 0.78, base * 18);
    },
    centre(x, z) {
      [cx, cz] = north(x, z);
      constrain();
    },
    pan(dx, dy) {
      cx -= dx / k;
      cz -= dy / k;
      constrain();
    },
    zoom(amount, x = w / 2, z = h / 2) {
      const next = clamp(k * amount, base * 0.78, base * 18);
      cx += (x - w / 2) * (1 / k - 1 / next);
      cz += (z - h / 2) * (1 / k - 1 / next);
      k = next;
      constrain();
    },
  };
}

export function openSiteMap(
  canvas,
  chart,
  origin,
  heading,
  found,
  stops,
  hooks,
) {
  const { layer, site, special, lead, contacts } = chart.map;
  const view = mapCamera(site, chart.map.radius);
  let fish = contacts();
  const g = canvas.getContext("2d"),
    frame = canvas.parentElement;
  const points = site.points.map(([name, x, depth, z], i) => ({
    i,
    x,
    z,
    depth,
    name,
  }));
  if (special)
    points.push({ i: 5, x: special[1], z: special[3], name: special[0] });
  extraViews(site).forEach(([name, x, , z], i) =>
    points.push({ i: i + 6, name, x, z }),
  );
  points.push({ i: -1, x: site.spawn[0], z: site.spawn[2], name: "Entry" });
  const bounds = [
    ...points.map((p) => [p.x, p.z]),
    [origin.x, origin.z],
    site.boat,
    [lead.x, lead.z],
    ...hooks.map((p) => [p.x, p.z]),
  ];
  let labels = true,
    showFish = true,
    route = true;
  const markers = [];
  const project = view.project;
  function resize(fit = false) {
    const { width: w, height: h } = frame.getBoundingClientRect();
    if (!w || !h) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    view.resize(w, h);
    if (fit) view.fit(bounds);
    draw();
  }
  function line(path, color, width = 1) {
    g.beginPath();
    path.forEach(({ x, z }, i) => (i ? g.lineTo(x, z) : g.moveTo(x, z)));
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
  }
  function dot(x, z, r, color, edge = "#061f2e", width = 1.6) {
    g.beginPath();
    g.arc(x, z, r, 0, tau);
    g.fillStyle = color;
    g.fill();
    g.strokeStyle = edge;
    g.lineWidth = width;
    g.stroke();
  }
  function text(value, x, z, color = "#ffffff", size = 12, align = "center") {
    g.font = "700 " + size + "px Manrope,sans-serif";
    g.textBaseline = "middle";
    g.textAlign = align;
    g.lineWidth = 3.5;
    g.lineJoin = "round";
    g.strokeStyle = "#06202edb";
    g.strokeText(value, x, z);
    g.fillStyle = color;
    g.fillText(value, x, z);
  }
  function icon(where, path, color, rotation = 0) {
    g.save();
    g.translate(where.x, where.z);
    g.rotate(rotation);
    const p = new Path2D(path);
    g.strokeStyle = "#042232";
    g.lineWidth = 3;
    g.stroke(p);
    g.fillStyle = color;
    g.fill(p);
    g.restore();
  }
  function draw() {
    const w = view.width,
      h = view.height,
      k = view.scale;
    const zero = project(0, 0),
      R = k * chart.map.radius;
    markers.length = 0;
    g.fillStyle = "#092b41";
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(zero.x, zero.z);
    g.rotate(view.angle);
    // Outside the chart the grid continues over plain water. Stretching
    // the rim would imply mapped relief beyond the sampled footprint.
    const n = layer.width;
    g.drawImage(layer, -R, -R, R * 2, R * 2);
    g.translate(-R, -R);
    g.scale((2 * R) / n, (2 * R) / n);
    chart.map.drawDepths(g, (2 * R) / n);
    g.restore();
    const interval =
      [1, 2, 5, 10, 20, 25, 50, 100, 200, 500].find((m) => m * k >= 68) ?? 500;
    const step = interval * k;
    for (let x = zero.x % step; x < w; x += step)
      line(
        [
          { x, z: 0 },
          { x, z: h },
        ],
        "#c8f6ff21",
      );
    for (let z = zero.z % step; z < h; z += step)
      line(
        [
          { x: 0, z },
          { x: w, z },
        ],
        "#c8f6ff21",
      );
    const fade = g.createRadialGradient(
      w / 2,
      h / 2,
      0,
      w / 2,
      h / 2,
      Math.hypot(w, h) / 2,
    );
    fade.addColorStop(0, "#00122700");
    fade.addColorStop(0.67, "#02172b15");
    fade.addColorStop(1, "#0110219a");
    g.fillStyle = fade;
    g.fillRect(0, 0, w, h);
    if (route) {
      const trail = [
        project(...approach(site)),
        ...stops.map((p) => project(p.x, p.z)),
      ];
      line(trail, "#08263299", 3.5);
      g.setLineDash([5, 5]);
      line(trail, "#a1f6dc", 1.8);
      g.setLineDash([]);
    }
    const you = project(origin.x, origin.z);
    const occupied = [you],
      boxes = [{ x: 0, z: 30, width: 260 }];
    const visible = ({ x, z }, margin = 9) =>
      x > margin && z > margin && x < w - margin && z < h - margin;
    const free = (x, z, gap) =>
      occupied.every((a) => Math.hypot(a.x - x, a.z - z) > gap);
    // At the mooring the three symbols can be at the same coordinate.
    // Keep the player's arrow exact and link nearby icons to their fixes.
    function pin(fix, ink) {
      if (visible(fix, 0) && !free(fix.x, fix.z, 25)) {
        const bearing = Math.atan2(fix.z - you.z, fix.x - you.x);
        for (let i = 0; i < 12; i++) {
          const a =
            bearing + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 6;
          const p = {
            x: fix.x + 30 * Math.cos(a),
            z: fix.z + 30 * Math.sin(a),
          };
          if (!visible(p, 14) || !free(p.x, p.z, 25)) continue;
          line([fix, p], "#042232", 3);
          line([fix, p], ink);
          occupied.push(p);
          return p;
        }
      }
      occupied.push(fix);
      return fix;
    }
    function caption(p, label, color) {
      if (!labels || !visible(p)) return;
      g.font = "700 12px Manrope,sans-serif";
      const width = g.measureText(label).width + 8;
      for (const [dx, dz] of [
        [18, 0],
        [-18 - width, 0],
        [-width / 2, 24],
        [-width / 2, -24],
      ]) {
        const x = p.x + dx,
          z = p.z + dz;
        if (x < 8 || x + width > w - 9 || z < 18 || z > h - 33) continue;
        if (
          occupied.some(
            (a) =>
              Math.abs(a.z - z) < 22 && a.x > x - 14 && a.x < x + width + 14,
          )
        )
          continue;
        if (
          boxes.some(
            (a) =>
              Math.abs(a.z - z) < 22 && a.x < x + width && a.x + a.width > x,
          )
        )
          continue;
        boxes.push({ x, z, width });
        text(label, x + 4, z, color, 12, "left");
        break;
      }
    }
    const buoys = lineFoot(site)
      ? [
          approach(site),
          secondaryBuoy(site),
          ...extraLineFeet(site).map(buoyTop),
        ].filter(Boolean)
      : [];
    for (const pt of buoys) {
      const a = project(...pt);
      dot(a.x, a.z, 4.5, "#ffb566");
      occupied.push(a);
    }
    hooks.forEach((hook, index) => {
      const a = project(hook.x, hook.z);
      occupied.push(a);
      markers.push({ ...a, hook, index, name: "Hook station " + (index + 1) });
      dot(a.x, a.z, 12, "#152d3a", "#b6deff");
      // A vector anchor works across devices without an emoji font.
      const x = a.x,
        y = a.z;
      const ink = "#d3eaff";
      dot(x, y - 5, 2, "#152d3a", ink);
      line(
        [
          { x, z: y - 3 },
          { x, z: y + 6 },
        ],
        ink,
        1.7,
      );
      line(
        [
          { x: x - 4, z: y - 1 },
          { x: x + 4, z: y - 1 },
        ],
        ink,
        1.7,
      );
      g.beginPath();
      g.arc(x, y, 6, 0.28, Math.PI - 0.28);
      g.stroke();
    });
    const guide = pin(project(lead.x, lead.z), "#ffcf59");
    const vessel = pin(project(...site.boat), "#87edff");
    for (const item of points) {
      const anchor = project(item.x, item.z);
      let { x, z } = anchor;
      if (visible(anchor, 0)) {
        search: for (let r = 0; r < 116; r += 10)
          for (let j = 0; j < 16; j++) {
            const a = (j * tau) / 16;
            const px = anchor.x + r * Math.cos(a),
              pz = anchor.z + r * Math.sin(a);
            if (visible({ x: px, z: pz }, 14) && free(px, pz, 29)) {
              x = px;
              z = pz;
              break search;
            }
          }
      }
      const m = { ...item, x, z, anchor };
      occupied.push(m);
      markers.push(m);
      const tone =
        item.i > 4
          ? "#ffbe92"
          : item.i < 0 || found.has(item.i)
            ? "#8ff3d5"
            : "#f0fcff";
      if (x !== anchor.x || z !== anchor.z) {
        line([anchor, m], "#052032", 3);
        line([anchor, m], tone, 1);
        dot(anchor.x, anchor.z, 2.5, tone);
      }
      dot(x, z, 12, "#062432", tone, 1.8);
      text(String(item.i + 1), x, z, tone, 13);
    }
    icon(
      vessel,
      "M0 -13 L7 -5 L7 9 L-7 9 L-7 -5Z",
      "#87edff",
      (site.boatHeading || 0) + view.angle,
    );
    icon(guide, "M0 -10 L9 0 L0 10 L-9 0Z", "#ffcf59");
    g.save();
    g.translate(you.x, you.z);
    g.rotate(heading + view.angle);
    const beam = g.createRadialGradient(0, 0, 0, 0, 0, 94);
    beam.addColorStop(0, "#defaffbb");
    beam.addColorStop(1, "#aafff200");
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, 94, -2.18, -0.96);
    g.fill();
    g.restore();
    icon(you, "M0 -16 L10 10 L0 5 L-10 10Z", "#ffffff", heading + view.angle);
    if (w > 390) {
      caption(you, "You");
      caption(guide, "Dive lead", "#ffdf84");
      caption(vessel, "Boat", "#acffff");
      for (const m of markers) if (m.i >= 0 || m.hook) caption(m, m.name);
    }
    if (showFish) {
      let count = 0;
      for (const contact of fish) {
        const p = project(contact.x, contact.z);
        if (
          !visible(p, 17) ||
          (p.x > w - 64 && (p.z > h - 179 || p.z < 70)) ||
          !free(p.x, p.z, 32) ||
          boxes.some(
            (b) =>
              Math.abs(p.z - b.z) < 16 &&
              p.x > b.x - 10 &&
              p.x < b.x + b.width + 10,
          )
        )
          continue;
        const m = { ...p, contact };
        occupied.push(m);
        markers.push(m);
        icon(p, "M-4 0 Q1 -7 8 0 Q1 7 -4 0 L-9 4 L-9 -4 Z", "#ffb393");
        if (++count > Math.min(48, (w * h) / 21000)) break;
      }
    }
    const bar = step > 112 ? step / 2 : step;
    g.lineWidth = 2;
    g.strokeStyle = "#ddfbff";
    g.stroke(new Path2D("M20 " + (h - 24) + "v5h" + bar + "v-5"));
    text(
      (step > 112 ? interval / 2 : interval) + " m",
      20,
      h - 36,
      "#e1f9ff",
      11,
      "left",
    );
    text("N", w - 31, 21, "white", 13);
    icon({ x: w - 31, z: 43 }, "M0 -12 L6 8 L0 4 L-6 8Z", "#ddfff9");
  }
  resize(true);
  return {
    markers,
    view,
    resize,
    redraw: draw,
    track(position, bearing) {
      origin = position;
      heading = bearing;
      fish = contacts();
      const p = view.project(origin.x, origin.z);
      if (
        p.x < 24 ||
        p.x > view.width - 24 ||
        p.z < 24 ||
        p.z > view.height - 24
      )
        view.centre(origin.x, origin.z);
      draw();
    },
    reset() {
      view.fit(bounds);
      draw();
    },
    locate() {
      view.centre(origin.x, origin.z);
      draw();
    },
    toggle(name, on) {
      if (name === "fish") showFish = on;
      if (name === "names") labels = on;
      if (name === "route") route = on;
      draw();
    },
  };
}

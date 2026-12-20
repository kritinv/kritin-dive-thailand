import { chartOffset } from "../sites/approach.js";

export function nearestMarker(markers, x, y, limit = 16) {
  let closest = null;
  for (const marker of markers) {
    const distance = Math.hypot(x - marker.x, y - marker.z);
    if (distance < limit && (!marker.contact || distance < 8)) {
      closest = marker;
      limit = distance;
    }
  }
  return closest;
}

// Undo the chart's bearing before sampling bathymetry or moving the diver.
export function unproject(site, px, pz) {
  const radians = (chartOffset(site) * Math.PI) / 180;
  const k = site.chartExtent / 136;
  return {
    x: k * (px * Math.cos(radians) + pz * Math.sin(radians)),
    z: k * (pz * Math.cos(radians) - px * Math.sin(radians)),
  };
}

// Default to the diver's depth or to an elevated reef view from the deck.
// Check shallower levels at this exact horizontal coordinate. Never push
// through a wreck wall, inside a colony or under a boat to make a jump fit.
export function chartDepth(bed, depth, clear) {
  if (!Number.isFinite(bed) || bed < 1.6) return null;
  const first = Math.min(Math.max(0.8, bed - 1.7), depth > 0.8 ? depth : 9);
  for (let d = first; d >= 0.8; d -= 0.5) if (clear(d)) return d;
  return null;
}

export function linkChart(
  canvas,
  list,
  map,
  teleport,
  { site, origin, pick, move, visit, goHook },
) {
  const frame = canvas.parentElement;
  const { markers, view } = map;
  const ring = document.createElement("i");
  ring.className = "chartRing";
  const reticle = document.createElement("i");
  reticle.className = "crosshair";
  const label = document.getElementById("chartReadout");
  const standard =
    "Drag to pan  ·  Scroll to zoom  ·  Select water to teleport";
  ring.hidden = reticle.hidden = true;
  frame.append(ring, reticle);
  const targets = new Map();
  for (const badge of markers) {
    if (badge.contact || badge.hook) continue;
    const i = badge.i;
    const marker = () => markers.find((m) => m.i === i);
    const number = [...list.querySelectorAll(".number")].find(
      (el) => Number(el.textContent) === i + 1,
    );
    if (!number) continue;
    const button = number.closest("button");
    const row = button.closest(".row") ?? button;
    targets.set(i, { row, name: number.nextSibling.textContent });
    row.onpointerenter = (e) => {
      if (e.pointerType !== "touch") highlight(marker());
    };
    row.onpointerleave = () => highlight(null);
    row.addEventListener("focusin", (e) => {
      if (e.target.matches(":focus-visible")) highlight(marker());
    });
    row.addEventListener("focusout", () => highlight(null));
  }
  let shown;
  function locate(node, x, z) {
    node.style.left = x + "px";
    node.style.top = z + "px";
  }
  function highlight(marker, fromPlot = false) {
    targets.get(shown?.i)?.row.classList.remove("linked");
    shown = marker;
    ring.hidden = !marker;
    reticle.hidden = true;
    if (!marker) {
      label.textContent = standard;
      return;
    }
    locate(ring, marker.x, marker.z);
    if (marker.hook) {
      label.textContent =
        marker.name +
        "  ·  " +
        marker.hook.depth.toFixed(1) +
        " m  ·  Jump nearby";
      return;
    }
    const f = marker.contact;
    if (f) {
      label.textContent =
        f.name + "  ·  " + f.depth.toFixed(1) + " m  ·  " + f.count + " fish";
      return;
    }
    const entry = targets.get(marker.i);
    if (fromPlot) entry?.row.classList.add("linked");
    label.textContent = (entry?.name ?? "Landmark") + "  ·  Teleport";
  }
  function hit(event, click) {
    const rect = canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const pz = event.clientY - rect.top;
    const marker = nearestMarker(markers, px, pz, 15);
    highlight(marker, true);
    if (marker) {
      canvas.style.cursor = "pointer";
      if (click) {
        if (marker.contact) {
          if (!visit(marker.contact))
            label.textContent = "No clear view of this fish";
        } else if (marker.hook) goHook(marker.hook);
        else teleport(marker.i);
      }
      return;
    }
    canvas.style.cursor = "default";
    const { x, z } = view.inverse(px, pz);
    const point = pick(x, z);
    locate(reticle, px, pz);
    reticle.hidden = false;
    reticle.classList.toggle("blocked", !point);
    canvas.style.cursor = point ? "none" : "not-allowed";
    if (!point) {
      label.textContent = "Obstructed or outside dive area";
      return;
    }
    const degrees =
      (Math.round(
        (Math.atan2(x - origin.x, origin.z - z) * 180) / Math.PI +
          chartOffset(site),
      ) +
        360) %
      360;
    const distance = Math.hypot(x - origin.x, z - origin.z);
    label.textContent =
      String(degrees).padStart(3, "0") +
      "°  ·  " +
      distance.toFixed(1) +
      " m away  ·  " +
      point.depth.toFixed(1) +
      " m deep  ·  " +
      (point.top < point.bed - 0.15
        ? "Structure " + point.top.toFixed(1) + " m  ·  "
        : "") +
      "Bottom " +
      point.bed.toFixed(1) +
      " m";
    if (click) move(point);
  }
  const fingers = new Map();
  let moved = false;
  function changed() {
    highlight(null);
    map.redraw();
  }
  function distance() {
    const [a, b] = fingers.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = fingers.size > 1;
  };
  canvas.onpointermove = (e) => {
    const a = fingers.get(e.pointerId);
    if (!a) {
      if (e.pointerType !== "touch" && !fingers.size) hit(e, false);
      return;
    }
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true;
    const before = fingers.size === 2 ? distance() : 0;
    a.x = e.clientX;
    a.y = e.clientY;
    if (before > 0) {
      const [p, q] = fingers.values(),
        r = canvas.getBoundingClientRect();
      view.zoom(
        distance() / before,
        (p.x + q.x) / 2 - r.left,
        (p.y + q.y) / 2 - r.top,
      );
    } else view.pan(dx, dy);
    canvas.style.cursor = "grabbing";
    changed();
  };
  canvas.onpointerup = (e) => {
    if (!fingers.delete(e.pointerId)) return;
    canvas.style.cursor = "crosshair";
    if (!moved && !fingers.size) hit(e, true);
  };
  canvas.onlostpointercapture = canvas.onpointercancel = (e) =>
    fingers.delete(e.pointerId);
  canvas.onpointerleave = () => highlight(null);
  canvas.onwheel = (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    view.zoom(
      Math.exp(
        -Math.max(-160, Math.min(160, e.deltaY * (e.deltaMode ? 18 : 1))) *
          0.0026,
      ),
      e.clientX - rect.left,
      e.clientY - rect.top,
    );
    changed();
    hit(e, false);
  };
  for (const [id, fn] of Object.entries({
    chartPlus: () => view.zoom(1.42),
    chartMinus: () => view.zoom(1 / 1.42),
    chartReset: map.reset,
    chartMe: map.locate,
  }))
    document.getElementById(id).onclick = () => {
      highlight(null);
      fn();
      map.redraw();
    };
  for (const [id, layer] of [
    ["chartFish", "fish"],
    ["chartNames", "names"],
    ["chartRoute", "route"],
  ]) {
    const toggle = document.getElementById(id);
    toggle.onclick = () => {
      const on = toggle.getAttribute("aria-pressed") !== "true";
      toggle.setAttribute("aria-pressed", String(on));
      map.toggle(layer, on);
      highlight(null);
    };
  }
  const observer = new ResizeObserver(() => {
    highlight(null);
    map.resize();
  });
  observer.observe(frame);
  highlight(null);
  return () => observer.disconnect();
}

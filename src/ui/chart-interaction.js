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
  markers,
  teleport,
  { site, origin, pick, move, visit, repaint },
) {
  const frame = canvas.parentElement;
  const ring = document.createElement("i");
  ring.className = "chartRing";
  const reticle = document.createElement("i");
  reticle.className = "crosshair";
  const label = document.getElementById("chartReadout");
  const standard = "Select open water to teleport";
  ring.hidden = reticle.hidden = true;
  frame.append(ring, reticle);
  const targets = new Map();
  for (const marker of markers) {
    if (marker.contact) continue;
    const number = [...list.querySelectorAll(".number")].find(
      (el) => Number(el.textContent) === marker.i + 1,
    );
    if (!number) continue;
    const button = number.closest("button");
    const row = button.closest(".row") ?? button;
    targets.set(marker.i, { row, name: number.nextSibling.textContent });
    row.onpointerenter = (e) => {
      if (e.pointerType !== "touch") highlight(marker);
    };
    row.onpointerleave = () => highlight(null);
    row.addEventListener("focusin", (e) => {
      if (e.target.matches(":focus-visible")) highlight(marker);
    });
    row.addEventListener("focusout", () => highlight(null));
  }
  let shown;
  function locate(node, x, z) {
    node.style.left = 50 + x / 3.44 + "%";
    node.style.top = 50 + z / 3.44 + "%";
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
    const px = ((event.clientX - rect.left) / rect.width - 0.5) * 344;
    const pz = ((event.clientY - rect.top) / rect.height - 0.5) * 344;
    const marker = nearestMarker(markers, px, pz, 11);
    highlight(marker, true);
    if (marker) {
      canvas.style.cursor = "pointer";
      if (click) {
        if (marker.contact) {
          if (!visit(marker.contact))
            label.textContent = "No clear view of this fish";
        } else teleport(marker.i);
      }
      return;
    }
    canvas.style.cursor = "default";
    if (Math.hypot(px, pz) > 136) return;
    const { x, z } = unproject(site, px, pz);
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
      " m deep  ·  Bottom " +
      point.bed.toFixed(1) +
      " m";
    if (click) move(point);
  }
  canvas.onpointermove = (event) => {
    if (event.pointerType !== "touch") hit(event, false);
  };
  canvas.onpointerleave = () => highlight(null);
  canvas.onclick = (event) => hit(event, true);
  const toggle = document.getElementById("chartFish");
  toggle.onclick = () => {
    const on = toggle.getAttribute("aria-pressed") !== "true";
    toggle.setAttribute("aria-pressed", String(on));
    markers = repaint(on);
    highlight(null);
  };
  highlight(null);
}

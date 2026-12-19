// The drawing is a square in chart units. Match the same badge for pointer
// feedback and teleport, including separated badges above the same wreck.
export function nearestMarker(markers, x, y) {
  let closest = null,
    limit = 16;
  for (const marker of markers) {
    const distance = Math.hypot(x - marker.x, y - marker.z);
    if (distance < limit) {
      closest = marker;
      limit = distance;
    }
  }
  return closest;
}

export function linkChart(canvas, list, markers, teleport) {
  const frame = canvas.parentElement;
  const ring = document.createElement("i");
  ring.className = "chartRing";
  const label = document.createElement("span");
  label.className = "chartLabel";
  ring.hidden = label.hidden = true;
  frame.append(ring, label);
  const targets = new Map();
  for (const marker of markers) {
    const number = [...list.querySelectorAll(".number")].find(
      (el) => Number(el.textContent) === marker.i + 1,
    );
    if (!number) continue;
    const button = number.closest("button");
    const row = button.closest(".row") ?? button;
    targets.set(marker, { row, name: number.nextSibling.textContent });
    row.onpointerenter = (e) => {
      if (e.pointerType !== "touch") highlight(marker);
    };
    row.onpointerleave = () => highlight(null);
    row.onfocusin = (e) => {
      if (e.target.matches(":focus-visible")) highlight(marker);
    };
    row.onfocusout = () => highlight(null);
  }
  let shown;
  function highlight(marker, fromPlot = false) {
    if (shown === marker) return;
    targets.get(shown)?.row.classList.remove("linked");
    shown = marker;
    const entry = targets.get(marker);
    ring.hidden = label.hidden = !entry;
    if (!entry) return;
    if (fromPlot) entry.row.classList.add("linked");
    ring.style.left = 50 + marker.x / 3.44 + "%";
    ring.style.top = 50 + marker.z / 3.44 + "%";
    label.textContent = entry.name;
  }
  function hit(event) {
    const rect = canvas.getBoundingClientRect();
    return nearestMarker(
      markers,
      ((event.clientX - rect.left) / rect.width - 0.5) * 344,
      ((event.clientY - rect.top) / rect.height - 0.5) * 344,
    );
  }
  canvas.onpointermove = (event) => {
    if (event.pointerType === "touch") return;
    const marker = hit(event);
    canvas.style.cursor = marker ? "pointer" : "default";
    highlight(marker, true);
  };
  canvas.onpointerleave = () => highlight(null);
  canvas.onclick = (event) => {
    const marker = hit(event);
    if (marker) teleport(marker.i);
  };
}

// Only one outstanding callback. Stop scheduling completely in modal menus.
// Keep simulation dt tied to real elapsed time, independent of display Hz.
export function renderLoop(
  draw,
  schedule = requestAnimationFrame,
  cancel = cancelAnimationFrame,
) {
  let handle = null,
    previous = null,
    due = 0,
    running = false;
  let limit = true;
  function tick(now) {
    handle = null;
    if (!running) return;
    if (!limit || now + 0.65 >= due) {
      const dt =
        previous === null
          ? 0
          : Math.max(0, Math.min(0.24, (now - previous) * 0.001));
      previous = now;
      const interval = 1000 / 30;
      // Discard missed frames instead of catching up after a stall.
      due =
        !limit || now - due > interval / 2 ? now + interval : due + interval;
      draw(dt);
    }
    if (running && handle === null) handle = schedule(tick);
  }
  return {
    cap(on) {
      limit = on;
      due = 0;
    },
    start() {
      if (running) return;
      previous = null;
      due = 0;
      running = true;
      handle = schedule(tick);
    },
    stop() {
      running = false;
      if (handle !== null) cancel(handle);
      handle = null;
    },
  };
}

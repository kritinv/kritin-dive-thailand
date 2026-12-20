// Only one outstanding callback. Stop scheduling completely in modal menus.
// Keep simulation dt tied to real elapsed time, independent of display Hz.
export function renderLoop(
  draw,
  schedule = requestAnimationFrame,
  cancel = cancelAnimationFrame,
  simulate = null,
  clock = globalThis,
) {
  let handle = null,
    previous = null,
    due = 0,
    running = false;
  let limit = true;
  let hidden = false;
  let timer = null;
  let lastTick = 0;
  // Hidden documents can stop receiving animation frames entirely. Keep
  // the dive clock, air, currents and pilot moving without a WebGL draw.
  function advance() {
    if (timer === null) return;
    const now = clock.performance.now();
    // Timers can be coalesced for up to a minute. Avoid replaying hours
    // of physics in a single task after the computer has been asleep.
    const seconds = Math.min(60, (now - lastTick) / 1000);
    lastTick = now;
    for (let left = seconds; left > 1e-6 && running; left -= 0.125)
      simulate(Math.min(left, 0.125));
  }
  function unschedule() {
    if (handle !== null) cancel(handle);
    if (timer !== null) clock.clearInterval(timer);
    handle = timer = null;
  }
  function begin() {
    previous = null;
    due = 0;
    if (hidden) {
      lastTick = clock.performance.now();
      timer = clock.setInterval(advance, 1000);
    } else handle = schedule(tick);
  }
  function tick(now) {
    handle = null;
    if (!running || hidden) return;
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
    if (running && !hidden && handle === null) handle = schedule(tick);
  }
  return {
    cap(on) {
      limit = on;
      due = 0;
    },
    start() {
      if (running) return;
      running = true;
      begin();
    },
    background(value) {
      if (!simulate || hidden === value) return;
      if (hidden) advance();
      hidden = value;
      unschedule();
      if (running) begin();
    },
    stop() {
      running = false;
      unschedule();
    },
  };
}

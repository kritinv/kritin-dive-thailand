// Only count velocity into a solid. Sliding along the hull, neutral
// breathing, a camera adjustment and a current alone must not cause hits.
export function createImpactMeter() {
  let hp, separated, cooldown, touching;
  function reset() {
    hp = 100;
    separated = 1;
    cooldown = 0;
    touching = false;
  }
  reset();
  function resolve(dt, wanted, actual, velocity) {
    if (!(dt > 0) || !hp) return 0;
    cooldown = Math.max(0, cooldown - dt);
    const dx = wanted.x - actual.x,
      dy = wanted.y - actual.y,
      dz = wanted.z - actual.z;
    const blocked = Math.hypot(dx, dy, dz);
    if (blocked < 0.00001) {
      separated += dt;
      if (separated > 0.42) touching = false;
      return 0;
    }
    separated = 0;
    const speed =
      (dx * velocity.x + dy * velocity.y + dz * velocity.z) / blocked;
    if (touching || cooldown || speed < 0.33) return 0;
    touching = true;
    cooldown = 1.15;
    const loss = Math.min(hp, 32, Math.round(3 + speed * 6));
    hp -= loss;
    return loss;
  }
  return {
    reset,
    bite(amount) {
      if (!Number.isFinite(amount) || amount <= 0) return 0;
      const loss = Math.min(hp, Math.floor(amount));
      hp -= loss;
      return loss;
    },
    resolve,
    get hp() {
      return hp;
    },
  };
}

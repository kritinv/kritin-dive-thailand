import { Vector3 } from "three";
import { frogPower } from "../controls/swimming.js";
import { generator } from "../environment/terrain.js";

const clamp = (v) => Math.max(0, Math.min(1, v));
const tau = Math.PI * 2;
const steel = new Set([9, 10, 11, 40, 44]);
const probes = [
  [0, 1, 0],
  [1, 0, 0],
  [-1, 0, 0],
  [0, 0, 1],
  [0, 0, -1],
];

// Sample the actual collision surfaces. The roof and sides of a passage
// contribute early reflections. A single wall in open water adds much less.
export function surroundings({ site, diver, guide, floor, collide }) {
  const probe = new Vector3();
  function solid(x, y, z) {
    if (floor(x, z) > y) return true;
    probe.set(x, y, z);
    collide?.(probe);
    return probe.x !== x || probe.y !== y || probe.z !== z;
  }
  const { x, y, z } = diver;
  let enclosure = 0;
  for (const [dx, dy, dz] of probes) {
    for (let r = 0.6; r <= 6 && y + r * dy < 0; r += 0.78) {
      if (solid(x + r * dx, y + r * dy, z + r * dz)) {
        enclosure += (dy ? 0.45 : 0.17) * (1 - r / 9);
        break;
      }
    }
  }
  let occluded = false;
  const distance = diver.distanceTo(guide);
  if (distance < 16) {
    for (let r = 0.6; r < distance - 0.4; r += 0.78) {
      probe.lerpVectors(diver, guide, r / distance);
      if (solid(probe.x, probe.y, probe.z)) {
        occluded = true;
        break;
      }
    }
  }
  const bed = floor(x, z);
  const relief = clamp((site.maxDepth + bed) / 4);
  const reef = clamp(1 - (y - bed) / 12) * (0.25 + 0.75 * relief);
  return {
    enclosure: clamp(enclosure),
    reef,
    occluded,
    metal: steel.has(site.index),
  };
}

// Generate short samples once. Foot impacts, gear rattles and water strokes
// can then be scheduled on the audio clock without doing DSP in the frame loop.
export function renderSoundscape(context) {
  const random = generator(2801);
  const rate = 24000;
  function sample(seconds, synth) {
    const buffer = context.createBuffer(1, Math.round(rate * seconds), rate);
    const samples = buffer.getChannelData(0);
    let low = 0;
    for (let i = 0; i < samples.length; i++) {
      const white = 2 * random() - 1;
      low += 0.067 * (white - low);
      samples[i] =
        synth(i / rate, low, white) * clamp((samples.length - i) / 150);
    }
    return buffer;
  }
  const step = sample(0.29, (t, low, white) => {
    const heel = Math.sin(tau * (110 - 156 * t) * t) + 1.4 * low;
    const buckle = Math.max(0, t - 0.046);
    return (
      0.53 * heel * clamp(t / 0.003) * Math.exp(-29 * t) +
      (0.19 * white + 0.13 * Math.sin(tau * 986 * buckle)) *
        clamp(buckle / 0.001) *
        Math.exp(-64 * buckle)
    );
  });
  const push = sample(
    0.49,
    (t, low, white) =>
      clamp(t / 0.019) * Math.exp(-8.4 * t) * (4.55 * low + 0.3 * white) +
      0.24 * Math.sin(tau * (168 - 225 * t) * t) * Math.exp(-14 * t) +
      low * 1.15 * Math.exp(-92 * Math.abs(t - 0.136)),
  );
  const hit = sample(
    0.19,
    (t, low) =>
      Math.exp(-34 * t) *
      (low * 2.3 + 0.77 * Math.sin(tau * (122 - 270 * t) * t)),
  );
  const creak = sample(
    1.2,
    (t, low) =>
      clamp(t / 0.034) *
      Math.exp(-4.3 * t) *
      (0.29 * Math.sin(tau * (119 + 4 * t) * t) +
        0.16 * Math.sin(tau * 265 * t) +
        low),
  );
  // Tiny, unevenly spaced cracks travel from both sides of the reef.
  const snaps = context.createBuffer(2, rate * 13, rate);
  for (let c = 0; c < 2; c++) {
    const channel = snaps.getChannelData(c);
    for (let start = 0; start < channel.length - 400; ) {
      const amplitude = 0.05 + 0.62 * random() ** 4;
      const frequency = 0.26 + 1.4 * random();
      for (let i = 0; i < 350; i++)
        channel[start + i] +=
          amplitude *
          Math.exp(-i / 47) *
          (Math.sin(frequency * i) + random() - 0.5);
      start += 46 + Math.floor(2240 * random() ** 2);
    }
  }
  return { step, push, hit, creak, snaps };
}

export function createSoundscape(
  context,
  master,
  surf,
  regulator,
  guideOffset,
  samples,
) {
  const random = generator(322);
  const target = (param, value, fade = 0.11) =>
    param.setTargetAtTime(value, context.currentTime, fade);
  function bus(destination = master) {
    const node = context.createGain();
    node.gain.value = 0;
    node.connect(destination);
    return node;
  }
  function sound(buffer, destination, rate = 1, loop = false, offset = 0) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    source.loop = loop;
    source.connect(destination);
    source.start(context.currentTime, offset);
    return source;
  }
  function oneShot(buffer, gain, pan = 0) {
    const panner = context.createStereoPanner();
    panner.pan.value = pan;
    panner.connect(master);
    const level = bus(panner);
    level.gain.value = gain;
    sound(buffer, level, 0.9 + 0.2 * random());
  }
  const reflections = context.createBiquadFilter();
  reflections.type = "lowpass";
  // Two unequal, damped paths. No feedback or long reverb tail on a cut.
  const wet = bus();
  for (const [delay, pan, level] of [
    [0.012, -0.52, 0.19],
    [0.033, 0.41, 0.13],
  ]) {
    const bounce = context.createDelay(0.05);
    bounce.delayTime.value = delay;
    const side = context.createStereoPanner();
    side.pan.value = pan;
    reflections.connect(bounce);
    bounce.connect(side);
    const echo = bus(wet);
    echo.gain.value = level;
    side.connect(echo);
  }
  const fins = bus(),
    rush = context.createBiquadFilter();
  rush.type = "lowpass";
  surf.connect(rush);
  rush.connect(fins);
  const reef = bus();
  const direction = context.createStereoPanner(),
    muffled = context.createBiquadFilter();
  muffled.type = "lowpass";
  muffled.connect(direction);
  direction.connect(master);
  const guideVoice = bus(muffled);
  guideVoice.connect(reflections);
  let backdrop,
    partner,
    terrain,
    previousFoot,
    nextProbe = 0,
    nextCreak = 0;
  function update(above, elapsed, environment) {
    const {
      aboard,
      deck,
      diver,
      guide,
      heading,
      stroke,
      speed,
      current,
      site,
    } = environment;
    const now = context.currentTime;
    if (aboard && deck.effort > 0.09 && !deck.driving) {
      const foot = Math.floor(deck.phase / Math.PI);
      if (foot !== previousFoot)
        oneShot(samples.step, 0.17 * deck.effort, foot % 2 ? -0.16 : 0.16);
      previousFoot = foot;
    } else previousFoot = undefined;
    if (above) {
      if (terrain) {
        terrain = undefined;
        target(wet.gain, 0);
        target(fins.gain, 0);
        target(reef.gain, 0);
        target(guideVoice.gain, 0);
        backdrop.stop(now + 0.5);
        partner?.stop(now + 0.5);
        partner = undefined;
      }
      return;
    }
    if (!terrain) {
      backdrop = sound(
        samples.snaps,
        reef,
        0.92 + (site.index % 11) * 0.016,
        true,
      );
      nextCreak = now + 1.3;
    }
    if (!terrain || now >= nextProbe) {
      terrain = surroundings(environment);
      nextProbe = now + 0.28;
      const { metal, enclosure } = terrain;
      target(reflections.frequency, metal ? 2250 : 1070);
      target(wet.gain, enclosure);
      target(reef.gain, 0.021 + 0.15 * terrain.reef * (1 - enclosure), 0.32);
      if (metal && enclosure > 0.24 && now >= nextCreak) {
        oneShot(samples.creak, 0.055 * enclosure, random() - 0.5);
        nextCreak = now + 7 + 13 * random();
      }
    }
    const kick =
      clamp(speed) *
      (1 - (stroke.scooter ?? 0)) *
      (0.22 + 0.66 * frogPower(stroke.phase));
    target(rush.frequency, 310 + 620 * kick);
    target(fins.gain, 0.12 * kick + 0.04 * clamp(current), 0.038);

    const distance = diver.distanceTo(guide);
    const gain =
      guide.y < -0.09 ? clamp(1 - distance / 16) / (1 + 0.25 * distance) : 0;
    const phase = elapsed + guideOffset;
    if (partner && (!gain || Math.abs(now - partner.origin - phase) > 0.21)) {
      target(partner.gain, 0, 0.028);
      partner.stop(now + 0.2);
      partner = undefined;
    }
    if (gain) {
      if (!partner) {
        const level = bus(guideVoice);
        const source = sound(
          regulator,
          level,
          1,
          true,
          phase % regulator.duration,
        );
        target(level.gain, 1, 0.028);
        partner = {
          origin: now - phase,
          gain: level.gain,
          stop: (at) => source.stop(at),
        };
      }
      const side =
        (guide.x - diver.x) * Math.cos(heading) +
        (guide.z - diver.z) * Math.sin(heading);
      target(direction.pan, (0.82 * side) / Math.max(distance, 1));
      target(muffled.frequency, terrain.occluded ? 390 : 760 + 1450 * gain);
      target(guideVoice.gain, (terrain.occluded ? 0.075 : 0.31) * gain);
    }
  }
  return {
    update,
    reflections,
    hit: () => oneShot(samples.hit, 0.63),
    push: () => oneShot(samples.push, 0.82),
  };
}

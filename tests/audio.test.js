import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import {
  createSound,
  prepareSound,
  renderRegulator,
} from "../src/divers/breathing.js";
import { surroundings } from "../src/divers/soundscape.js";

function rms(samples) {
  let sum = 0;
  for (const sample of samples) sum += sample * sample;
  return Math.sqrt(sum / samples.length);
}

test("each regulator cycle has distinct intake, clustered exhaust, recovery and headroom", () => {
  const { left, right, rate } = renderRegulator();
  const period = rate * 5.7;
  assert.equal(left.length, right.length);
  assert.ok(left.length >= period * 5 && left.length % period === 0);
  for (const samples of [left, right]) {
    const window = (offset, from, to) =>
      samples.subarray(
        offset + Math.round(from * rate),
        offset + Math.round(to * rate),
      );
    let peak = 0;
    for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
    assert.ok(peak > 0.42 && peak < 0.7);
    assert.ok(Math.abs(samples.at(-1) - samples[0]) < 0.0001);
    for (let i = 0; i < samples.length; i += period) {
      const draw = rms(window(i, 0.16, 2.1));
      const exhaust = rms(window(i, 2.65, 4.49));
      assert.ok(draw > 0.1 && exhaust > 0.095);
      assert.ok(draw / exhaust > 0.65 && draw / exhaust < 1.5);
      assert.ok(rms(window(i, 2.54, 2.64)) < 0.001);
      assert.ok(rms(window(i, 5.03, 5.65)) < 0.001);
      if (i > 0) assert.notDeepEqual(window(i, 2.7, 2.8), window(0, 2.7, 2.8));
    }
  }
  // The close regulator stays centred. Exhaust flows to both sides.
  function width(start, stop) {
    const delta = left.slice(rate * start, rate * stop);
    for (let i = 0; i < delta.length; i++) delta[i] -= right[i + start * rate];
    return rms(delta);
  }
  assert.ok(width(2.65, 4.49) > 2 * width(0.16, 2.1));
});

// Record Web Audio routing and scheduling without a speaker or browser.
class Graph {
  currentTime = 0;
  sources = [];
  oscillators = [];
  pans = [];
  delays = [];
  destination = {};
  node() {
    const param = () => ({
      setTargetAtTime(value) {
        this.value = value;
      },
      setValueAtTime(value) {
        this.value = value;
      },
      linearRampToValueAtTime(value) {
        this.value = value;
      },
      exponentialRampToValueAtTime(value) {
        this.value = value;
      },
    });
    return {
      gain: param(),
      frequency: param(),
      playbackRate: param(),
      pan: param(),
      delayTime: param(),
      outputs: [],
      connect(target) {
        this.outputs.push(target);
      },
      setPeriodicWave() {},
      start(...args) {
        this.started = args;
      },
      stop(at) {
        this.stopped = at;
      },
    };
  }
  createBuffer(n, length, rate) {
    const channels = Array.from({ length: n }, () => new Float32Array(length));
    return { duration: length / rate, getChannelData: (i) => channels[i] };
  }
  createBufferSource() {
    const source = this.node();
    this.sources.push(source);
    return source;
  }
  createOscillator() {
    const osc = this.node();
    this.oscillators.push(osc);
    return osc;
  }
  createGain() {
    return this.node();
  }
  createDelay() {
    const delay = this.node();
    this.delays.push(delay);
    return delay;
  }
  createStereoPanner() {
    const pan = this.node();
    this.pans.push(pan);
    return pan;
  }
  createBiquadFilter() {
    return this.node();
  }
  createWaveShaper() {
    return this.node();
  }
  createPeriodicWave() {}
  resume() {
    this.running = true;
  }
  suspend() {
    this.running = false;
  }
}

function recordAudio(t) {
  const graph = new Graph();
  const previous = globalThis.AudioContext;
  globalThis.AudioContext = class {
    constructor() {
      return graph;
    }
  };
  t.after(() => {
    if (previous) globalThis.AudioContext = previous;
    else delete globalThis.AudioContext;
  });
  return graph;
}

test("preparing dive audio creates no sources and activation reuses the buffers", () => {
  const graph = new Graph();
  graph.suspend();
  const prepared = prepareSound(graph);
  assert.equal(graph.running, false);
  assert.equal(graph.sources.length, 0);
  assert.equal(graph.oscillators.length, 0);
  graph.createBuffer = () => assert.fail("rebuilding audio during entry");
  const sound = createSound(prepared);
  sound.play(0, true);
  assert.equal(graph.running, true);
  assert.equal(graph.sources[0].buffer, prepared.noise);
  sound.splash();
  assert.equal(graph.sources.at(-1).buffer, prepared.noise);
  sound.mix(false, 0, 0.84);
  assert.equal(graph.sources.at(-1).buffer, prepared.buf);
  sound.push();
  assert.equal(graph.sources.at(-1).buffer, prepared.samples.push);
  sound.ring();
  const ring = graph.oscillators.at(-1);
  assert.equal(ring.stopped, graph.currentTime + 0.16);
  assert.equal(ring.frequency.value, 480);
});

test("regulator re-enters on the dive clock and dominates the submerged mix", (t) => {
  const graph = recordAudio(t);
  const sound = createSound();
  sound.play(0, true);
  sound.mix(true, 2100, 0);
  const [surf] = graph.sources;
  const [foam, filter] = surf.outputs;
  const [sea] = filter.outputs;
  const engine = graph.oscillators[0].outputs[0];
  assert.equal(graph.sources.length, 1);
  assert.ok(engine.gain.value > 0 && foam.gain.value > 0);
  assert.equal(sea.gain.value, 0);
  graph.currentTime = 23;
  sound.mix(false, 2100, 2.71);
  const breath = graph.sources[1],
    voice = breath.outputs[0];
  assert.deepEqual(breath.started, [23, 2.71]);
  assert.equal(engine.gain.value, 0);
  assert.equal(foam.gain.value, 0);
  assert.equal(filter.type, "lowpass");
  assert.ok(filter.frequency.value < 400 && sea.gain.value > 0);
  const signal = rms(breath.buffer.getChannelData(0)) * voice.gain.value;
  const background = rms(surf.buffer.getChannelData(0)) * sea.gain.value;
  assert.ok(signal > 10 * background);
  graph.currentTime += 0.05;
  sound.mix(false, 0, 2.76);
  assert.equal(graph.sources.length, 2);
  sound.mix(false, 0, 0);
  assert.ok(breath.stopped > graph.currentTime);
  assert.equal(voice.gain.value, 0);
  assert.deepEqual(graph.sources[2].started, [graph.currentTime, 0]);
  sound.mix(true, 0, 0);
  assert.equal(graph.sources[2].outputs[0].gain.value, 0);
  sound.splash();
  const splash = graph.sources.at(-1).outputs[0],
    master = voice.outputs[0];
  for (const channel of [splash, engine, foam, sea])
    assert.deepEqual(channel.outputs, [master]);
  assert.equal(master.outputs[0], graph.destination);
  assert.ok(master.curve.every((x) => Math.abs(x) < 0.925));
  assert.equal(master.curve[(master.curve.length - 1) / 2], 0);
  sound.pause();
  assert.equal(graph.running, false);
  sound.play(2.1, false);
  assert.equal(graph.running, true);
  assert.deepEqual(graph.sources.at(-1).started, [graph.currentTime, 2.1]);
  const breathing = graph.sources.at(-1);
  sound.mix(false, 0, 2.1, true);
  assert.equal(breathing.outputs[0].gain.value, 0);
  assert.ok(sea.gain.value > 0);
  graph.currentTime += 0.9;
  sound.mix(false, 0, 3, true);
  assert.equal(graph.sources.at(-1), breathing);
  sound.mix(false, 0, 3, false);
  assert.deepEqual(graph.sources.at(-1).started, [graph.currentTime, 3]);
});

test("reefs, overhangs and intervening bulkheads affect the sound at the listener", () => {
  const env = {
    site: { index: 40, maxDepth: 27 },
    diver: new Vector3(0, -20, 0),
    guide: new Vector3(4, -20, 0),
    floor: () => -27,
  };
  const open = surroundings(env);
  assert.equal(open.enclosure, 0);
  assert.equal(open.occluded, false);
  const reef = surroundings({ ...env, floor: () => -21 });
  assert.ok(reef.reef > open.reef);
  env.collide = (p) => {
    if (Math.abs(p.x - 2) < 0.5) p.x = 1.5;
    if (Math.abs(p.y + 18) < 0.5) p.y = -18.5;
  };
  const hold = surroundings(env);
  assert.ok(hold.enclosure > 0.35 && hold.occluded && hold.metal);
  assert.deepEqual(env.guide.toArray(), [4, -20, 0]);
  assert.deepEqual(env.diver.toArray(), [0, -20, 0]);
});

test("footfalls, water push, fin strokes and the guide follow the dive", (t) => {
  const graph = recordAudio(t);
  const sound = createSound();
  const env = {
    aboard: true,
    deck: { phase: 0, effort: 0.86 },
    site: { index: 42, maxDepth: 24 },
    diver: new Vector3(0, -16, 0),
    guide: new Vector3(2, -16, 0),
    heading: 0,
    stroke: { phase: 0 },
    speed: 0,
    current: 0,
    floor: () => -17,
  };
  const mix = () => sound.mix(env.aboard, 0, graph.currentTime, false, env);
  mix();
  mix();
  assert.equal(graph.sources.length, 2, "one deck impact on this foot");
  env.deck.phase = Math.PI;
  mix();
  assert.equal(graph.sources.length, 3);
  const [surf, first, second] = graph.sources;
  assert.ok(first.outputs[0].outputs[0].pan.value > 0);
  assert.ok(second.outputs[0].outputs[0].pan.value < 0);
  env.aboard = false;
  graph.currentTime = 2;
  mix();
  const [, , , breath, reef, partner] = graph.sources;
  assert.equal(partner.buffer, breath.buffer);
  assert.deepEqual(partner.started, [2, 2 + 1.38]);
  const guide = partner.outputs[0].outputs[0];
  const panner = guide.outputs[0].outputs[0];
  const fins = surf.outputs[2].outputs[0];
  assert.equal(fins.gain.value, 0);
  assert.ok(panner.pan.value > 0.7);
  assert.ok(guide.gain.value > 0 && guide.gain.value < 0.25);
  assert.ok(reef.outputs[0].gain.value > 0.08);
  assert.equal(graph.delays.length, 2);
  env.heading = Math.PI;
  env.speed = 1;
  env.stroke.phase = Math.PI / 2;
  graph.currentTime = 3;
  mix();
  assert.ok(fins.gain.value > 0.08 && panner.pan.value < -0.7);
  assert.equal(graph.sources.at(-1), partner, "no ongoing source churn");
  env.guide.x = 30;
  mix();
  assert.ok(partner.stopped > graph.currentTime);
  sound.push();
  const push = graph.sources.at(-1);
  assert.ok(!push.loop && push.buffer.duration < 1);
  assert.ok(rms(push.buffer.getChannelData(0)) > 0.03);
  env.aboard = true;
  mix();
  assert.ok(reef.stopped > graph.currentTime);
  assert.equal(fins.gain.value, 0);
});

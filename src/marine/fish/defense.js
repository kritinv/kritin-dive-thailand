import { MathUtils, Vector3 } from "three";

// Arcade tuning only. A deliberate water push can provoke one defender at
// a time. Smaller grazers give up sooner. Open-water triggerfish disperse.
const territories = {
  // Minimum push power, defence radius, lunge speed, HP cost, counters
  "Titan triggerfish": [0.08, 5.8, 3.8, 12, 2],
  "Yellowmargin triggerfish": [0.12, 5.1, 3.3, 9, 1],
  "Finescale triggerfish": [0.16, 4.4, 3.1, 8, 1],
  "Clown triggerfish": [0.19, 4.1, 2.9, 7, 1],
  "Orange-lined triggerfish": [0.22, 3.8, 2.8, 6, 1],
  "Wedge-tail triggerfish": [0.24, 3.6, 2.6, 5, 1],
  "Picasso triggerfish": [0.27, 3.4, 2.5, 4, 1],
  "Halfmoon triggerfish": [0.29, 3.2, 2.4, 4, 1],
};

// These fish use defensive spines on contact. A passing pressure wave
// cannot sting the player. Damage is an arcade value, not venom potency.
const spines = new Map([
  ["Zebra lionfish", 6],
  ["Plaintail turkeyfish", 6],
  ["Raggy scorpionfish", 6],
  ["Yellowfin scorpionfish", 6],
  ["Tasselled scorpionfish", 6],
  ["False stonefish", 6],
  ["Estuarine stonefish", 9],
  ["Reef stonefish", 9],
]);
const sergeant = "Indo-Pacific sergeant";
const rush = [0.44, 1.95, 1.94, 0, 0];

export function defenseNote(name) {
  if (spines.has(name))
    return "A close hand strike can catch a spine and cost HP. A water pulse from farther away is harmless to you.";
  if (name === sergeant)
    return "A guard near the reef may dart at you once, then turn back to its patch.";
  if (territories[name])
    return "A threatened fish can turn and charge. Swim sideways to dodge the rush or leave its territory.";
}

const flight = {
  damsel: 1.48,
  wrasse: 1.18,
  grouper: 0.48,
  trigger: 1.12,
  batfish: 0.67,
};
export function reaction(species) {
  const territory =
    species.name === sergeant ? rush : territories[species.name];
  return {
    territory,
    scatter: spines.has(species.name)
      ? 0.22
      : territory
        ? 0.34
        : (flight[species.gait?.[0]] ?? 1),
  };
}

// Drop only the defeated individual for the rest of this dive. Preserve
// the remaining fish's neighbour references, fin beat, and pose history.
function retire({ group, index }) {
  const { fish, mesh, track } = group;
  const last = fish.length - 1 - group.losses;
  group.losses++;
  if (index === last) return;
  [fish[index], fish[last]] = [fish[last], fish[index]];
  fish[index].index = index;
  fish[last].index = last;
  const beat = mesh.geometry.attributes.beat;
  beat.copyAt(index, beat, last);
  beat.needsUpdate = true;
  track.copyWithin(8 * index, 8 * last, 8 * (last + 1));
}

export function createDefense(floor, collide) {
  let actor = null,
    lastStrike = -1,
    event = null,
    nextBite = -Infinity,
    quietUntil = -Infinity;
  const goal = new Vector3(),
    probe = new Vector3(),
    contact = new Vector3();
  const { min, max, hypot, sin, cos, atan2 } = Math;
  const { clamp } = MathUtils;

  function announce(kind, message, damage = 0) {
    const name = actor.group.species.name;
    event = { kind, name, damage, message: name + " · " + message };
  }

  function freePath(from, to) {
    // Sample swept segments to prevent bites through a wall or wreck.
    const steps = Math.ceil(from.distanceTo(to) / 0.25);
    for (let j = 1; j <= steps; j++) {
      probe.lerpVectors(from, to, j / steps);
      if (probe.y < floor(probe.x, probe.z) + 0.11) return false;
      if (!collide) continue;
      contact.copy(probe);
      collide(contact);
      if (contact.distanceToSquared(probe) > 0.038) return false;
    }
    return true;
  }

  function hit(pulse, point, diver, size, threshold) {
    if (!pulse || pulse.power < threshold) return false;
    if (
      pulse.center.distanceToSquared(point) >
      (pulse.radius + size * 0.26) ** 2
    )
      return false;
    // The widening front can overlap the player. Don't count a missed
    // sweep travelling the other way as a parry.
    goal.subVectors(point, diver);
    if (goal.dot(pulse.forward) < 0.36 * goal.length()) return false;
    return freePath(diver, point);
  }

  // The diver's forearm sweeps a short capsule. Only one direct
  // contact per hand stroke, distinct from the longer water impulse.
  function strike(name, point, size, diver, pulse) {
    if (actor || event || pulse.id === lastStrike || diver.y > -0.16)
      return false;
    const reach = min(0.26, size * 0.31);
    goal.subVectors(point, pulse.origin);
    const axial = goal.dot(pulse.forward);
    if (
      axial <= 0.07 ||
      axial > 1.04 + reach ||
      goal.lengthSq() - axial * axial > (0.31 + min(0.16, size * 0.14)) ** 2 ||
      pulse.center.distanceToSquared(pulse.origin) > 2.55 ** 2 ||
      !freePath(diver, point)
    )
      return false;
    lastStrike = pulse.id;
    const damage = spines.get(name);
    event = damage
      ? {
          kind: "sting",
          name,
          damage,
          message: name + " · Spine contact −" + damage + " HP",
        }
      : { kind: "hit", name, damage: 0, message: name + " · Hit" };
    return true;
  }

  function phase(name, time) {
    actor.phase = name;
    actor.since = time;
  }

  function escape(time) {
    phase("return", time);
    announce("escaped", "Back to the reef");
  }

  function begin(time, diver, pulse, countAt, density) {
    event = null;
    if (!actor) return;
    const a = actor;
    const dt = clamp(time - a.last, 0, 0.13);
    if (time < a.last || a.index >= countAt(a.group, density)) {
      if (a.phase === "flee") retire(a);
      actor = null;
      return;
    }
    a.last = time;
    const [, radius, speed, damage] = a.group.response.territory;
    const retreating = a.phase === "return" || a.phase === "flee";
    if (!retreating) {
      if (
        diver.y > -0.16 ||
        a.home.distanceTo(diver) > radius + 0.9 ||
        time - a.start > 11 ||
        a.position.distanceTo(diver) > radius + 1.3
      ) {
        escape(time);
      } else if (
        pulse &&
        pulse.id !== a.pulse &&
        hit(pulse, a.position, diver, a.size, 0.053)
      ) {
        if (a.rush) {
          escape(time);
          return;
        }
        a.pulse = pulse.id;
        a.counters--;
        phase(a.counters ? "recover" : "flee", time);
        if (a.counters) announce("repelled", "Repelled · Push once more");
        else announce("defeated", "Defeated");
      }
    }

    const elapsed = time - a.since;
    const distance = a.position.distanceTo(diver);
    let pace = 0;
    if (a.phase === "display") {
      goal.copy(diver);
      // Give the diver time to see the turn and release another sweep.
      if (elapsed > (a.rush ? 0.32 : 1.31)) {
        phase("lunge", time);
        a.aim.copy(diver);
      } else pace = distance < 1.22 ? -0.72 : 0.13;
    } else if (a.phase === "lunge") {
      // Commit to the original line of attack. Lateral motion can dodge it.
      goal.copy(a.aim);
      pace = speed * min(1, 0.44 + elapsed * 3.7);
      if (a.rush) {
        // A single short feint ends outside the diver's mask. Guards
        // never enter the triggerfish bite, defeat or removal states.
        if (
          distance < 0.42 ||
          elapsed > 0.83 ||
          a.position.distanceTo(a.aim) < 0.18
        ) {
          phase("return", time);
          pace = 0;
        }
      } else if (
        distance < 0.34 + 0.5 * a.size &&
        time >= nextBite &&
        freePath(a.position, diver)
      ) {
        nextBite = time + 2.6;
        announce("bite", "Bite −" + damage + " HP · Push back", damage);
        phase("recover", time);
        pace = 0;
      } else if (goal.distanceTo(a.position) < 0.19 || elapsed > 1.96) {
        phase("recover", time);
        pace = 0;
      }
    } else if (a.phase === "recover" || a.phase === "flee") {
      const leaving = a.phase === "flee";
      goal.copy(a.position).sub(diver);
      if (goal.lengthSq() < 0.001) goal.set(-cos(a.yaw), 0, sin(a.yaw));
      goal.normalize();
      goal.y *= 0.36;
      goal.add(a.position);
      pace = leaving ? speed : max(0, 2.34 - distance) * 2.2;
      if (leaving && elapsed > 1.38) {
        retire(a);
        quietUntil = time + 1.3;
        actor = null;
        return;
      }
      if (!leaving && elapsed > 0.86) phase("display", time);
    } else {
      goal.copy(a.lane);
      if (goal.distanceTo(a.position) < 0.17 || elapsed > 5.1) {
        quietUntil = time + 0.9;
        actor = null;
        return;
      }
      pace = min(speed * 0.74, goal.distanceTo(a.position) * 2.85);
    }

    const dx = goal.x - a.position.x,
      dz = goal.z - a.position.z;
    const diff = atan2(-dz, dx) - a.yaw;
    const steering = clamp(atan2(sin(diff), cos(diff)), -dt * 8, dt * 8);
    a.yaw += steering;
    a.pitch += clamp(
      atan2(goal.y - a.position.y, hypot(dx, dz)) - a.pitch,
      -dt * 5,
      dt * 5,
    );
    a.bank = 0.19 * sin(8 * elapsed) - clamp(steering, -0.37, 0.37);
    const travel = dt * pace * max(0, cos(diff));
    goal
      .set(cos(a.yaw) * cos(a.pitch), sin(a.pitch), -sin(a.yaw) * cos(a.pitch))
      .multiplyScalar(travel)
      .add(a.position);
    goal.y = min(-0.32, max(goal.y, floor(goal.x, goal.z) + 0.29));
    if (freePath(a.position, goal)) a.position.copy(goal);
    else if (a.phase === "lunge") escape(time);
  }

  function engage(group, index, time, point, yaw, pitch, diver, pulse) {
    if (actor || time < quietUntil || diver.y > -0.16) return;
    const [threshold, radius, , , counters] = group.response.territory;
    const size = group.fish[index].size;
    const guarding = group.species.name === sergeant;
    // Only occasional members near the bottom are territorial. Keep the
    // rest with the school, even when several are struck by the same wave.
    if (
      guarding &&
      (index % 4 || point.y - floor(point.x, point.z) > 1.8 || event)
    )
      return;
    if (
      point.distanceToSquared(diver) > radius * radius ||
      !hit(pulse, point, diver, size, threshold)
    )
      return;
    actor = {
      group,
      index,
      size,
      counters,
      rush: guarding,
      yaw,
      pitch,
      bank: 0,
      pulse: pulse.id,
      phase: "display",
      since: time,
      last: time,
      start: time,
      position: point.clone(),
      home: point.clone(),
      lane: point.clone(),
      aim: point.clone(),
    };
    announce(
      "warning",
      guarding ? "Guarding the reef" : "Charging · Push again or swim away",
    );
  }

  return {
    begin,
    freePath,
    strike,
    engage,
    get actor() {
      return actor;
    },
    take() {
      const result = event;
      event = null;
      return result;
    },
  };
}

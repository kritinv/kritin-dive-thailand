import * as T from "three";
import { stride, entryDuration } from "../boats/deck.js";
import { routes } from "../sites/routes.js";
import { createTeam } from "./team.js";

const { smoothstep, lerp } = T.MathUtils;
const { PI } = Math;
export const roles = ["Dive lead", "Diver 1", "Diver 2", "Diver 3", "Diver 4"];
export const colors = ["#ffca37", "#43e6ca", "#ff7647", "#d0ed60", "#70bbff"];
const stations = [
  [-1.04, 5.41],
  [1.04, 5.15],
  [-1.04, 3.28],
  [1.04, 2.18],
];
const formation = [
  [-0.82, 15.5],
  [0, 12.64],
  [-2.25, 13.2],
  [2.25, 13.2],
  [1.15, 15.1],
];
// Stagger the entries. The group checks in at the surface before descending
// together, then hands over to the site's underwater navigation.
const gap = 1.53;
const gathering = gap * 4 + 2.41;
const descent = gathering + 5.4;
const vector = () => new T.Vector3();
export function createExpedition(scene, site, floor, collide, nav) {
  const tour = routes[site.index];
  const team = createTeam(site, floor, collide, nav, tour.order);
  const vessel = scene.getObjectByName("Dive boat");
  const times = roles.map(() => 0),
    splashes = roles.map(() => false);
  const positions = roles.map(vector),
    launches = roles.map(vector),
    arrivals = roles.map(vector);
  const waiting = roles.map(() => null),
    active = roles.map(() => null);
  const stern = vector(),
    basis = vector(),
    probe = vector();
  const group = {
    selected: 1,
    auto: true,
    active: false,
    positions,
    waiting,
    states: active,
    team,
    tour,
    clock: 0,
    locked: false,
    entering: false,
    phase: "On deck",
    stage: false,
    followLook: 0,
  };
  scene.userData.party = group;
  function station(i) {
    return stations[i < group.selected ? i : i - 1];
  }
  group.board = () => {
    group.active = false;
    group.entering = group.locked = group.stage = false;
    group.phase = "On deck";
    group.clock = 0;
    group.states = active;
    active.fill(null);
    waiting.fill(null);
    team.reset();
  };
  group.deck = (time, deck) => {
    for (let i = 0; i < roles.length; i++) {
      if (i === group.selected) continue;
      const [x, z] = station(i);
      const offset = Math.max(0, 1 - Math.abs(z - deck.z) / 1.4);
      const lean = 0.032 * Math.sin(1.57 * time + 1.28 * i);
      const y = 2.914 - 0.021 * z + 0.009 * Math.sin(0.93 * time + i);
      positions[i].set(x + Math.sign(x) * offset * 0.066, y, z);
      vessel.localToWorld(positions[i]);
      scene.userData.stand(
        positions[i],
        nav.yaw - Math.sign(x) * 2.42 + lean,
        true,
        0,
        time + i,
        0,
        0,
        0,
        i,
        lean,
      );
    }
  };
  group.start = (skip = false) => {
    group.active = true;
    group.entering = group.locked = group.stage = !skip;
    group.clock = skip ? descent : -1.78;
    group.followLook = 0;
    group.phase = skip ? "Explore" : "Group entry";
    group.states = active;
    active.fill(null);
    waiting.fill(null);
    splashes.fill(false);
    team.reset();
    const [x, z] = nav.jump();
    stern.set(x, 0, z);
    const order = [0, 1, 2, 3, 4];
    if (group.selected > 1)
      [order[1], order[group.selected]] = [group.selected, 1];
    const side = vector().set(Math.cos(nav.yaw), 0, Math.sin(nav.yaw));
    const aft = vector().set(-Math.sin(nav.yaw), 0, Math.cos(nav.yaw));
    for (let i = 0; i < 5; i++) {
      const rank = order.indexOf(i);
      times[i] = gap * rank;
      const [a, b] = formation[rank];
      launches[i].set(
        rank === 0 && group.selected !== 0 ? -0.85 : 0,
        2.69,
        8.68,
      );
      vessel.localToWorld(launches[i]);
      const p = arrivals[i];
      for (const scale of [1, 0.68, 0.35, 0]) {
        p.copy(stern)
          .addScaledVector(side, a * scale)
          .addScaledVector(aft, (b - 11.35) * scale);
        if (
          !site.coastBlocked(p.x, p.z, 0.46) &&
          floor(p.x, p.z) < -3.9 &&
          !nav.underHull(p.x, p.z)
        )
          break;
      }
      p.y = Math.max(-3.8, floor(p.x, p.z) + 1.06);
      collide(p);
      positions[i].copy(p);
    }
    if (skip) group.auto = false;
  };
  group.step = (dt, time, diver, current, heading, splash) => {
    group.clock += dt;
    const clock = group.clock,
      selected = group.selected;
    const myTime = clock - times[selected];
    group.myTime = myTime;
    const headingOut = nav.yaw + PI;
    if (group.stage && clock < descent) {
      const sink = smoothstep(clock, gathering, descent);
      group.entering = myTime < entryDuration;
      group.phase = group.entering
        ? "Group entry"
        : clock < gathering
          ? "Regroup at surface"
          : "Descend together";
      for (let i = 0; i < 5; i++) {
        if (i === selected && !group.locked && !group.auto) {
          positions[i].copy(diver);
          waiting[i] = null;
          continue;
        }
        const t = clock - times[i],
          p = positions[i];
        if (t < 0) {
          const [x, z] = i === selected ? [0, 8.68] : station(i);
          const duration = Math.max(0.01, (8.68 - z) / 2.06);
          const u = 1 + Math.min(0, Math.max(-1, t / duration));
          const aft = lerp(z, 8.68, u);
          const lane = i === 0 && i !== selected ? -0.85 : 0;
          const cross = smoothstep(u, 0, 0.48);
          const lateral = lerp(x, lane, cross);
          p.set(
            lateral,
            2.69 + (0.224 - 0.021 * aft) * smoothstep(7.86 - aft, 0, 0.49),
            aft,
          );
          vessel.localToWorld(p);
          waiting[i] = {
            heading: headingOut - Math.sign(x) * 0.72 * (1 - cross),
            effort: i === selected ? 0 : smoothstep(u, 0, 0.2),
            phase: (aft - z) * 6.3,
            brace: smoothstep(t, -0.55, -0.15),
          };
        } else if (t < entryDuration) {
          const pose = stride(t, launches[i].y, -0.92);
          basis.lerpVectors(stern, arrivals[i], 0.44);
          p.lerpVectors(launches[i], basis, pose.travel);
          p.y = pose.height;
          waiting[i] = {
            heading: headingOut,
            split: pose.split,
            brace: 1,
            trim: 0,
          };
          if (!splashes[i] && p.y < 1.41) {
            splashes[i] = true;
            scene.userData.splash(p.x, p.z);
            splash(i === selected);
          }
        } else {
          p.lerpVectors(
            stern,
            arrivals[i],
            lerp(0.44, 1, smoothstep(t, entryDuration, entryDuration + 2.19)),
          );
          p.y =
            lerp(
              -0.92,
              0.105,
              smoothstep(t, entryDuration, entryDuration + 0.94),
            ) +
            0.044 * Math.sin(clock * 2 + i);
          p.y = lerp(p.y, arrivals[i].y, sink);
          probe.copy(p);
          collide(probe);
          if (probe.y < 0.24 && !nav.underHull(probe.x, probe.z)) p.copy(probe);
          const yaw =
            headingOut +
            (i === 0
              ? PI * (1 - smoothstep(clock, gathering - 1, gathering + 1.2))
              : 0);
          waiting[i] = {
            heading: yaw,
            trim: smoothstep(sink, 0.48, 1),
            phase: time * 2 + i,
            effort: 0.09,
            brace: 0,
          };
        }
      }
      if (!group.entering) group.locked = false;
    } else {
      group.stage = group.entering = group.locked = false;
      waiting.fill(null);
      if (!group.auto) positions[selected].copy(diver);
      group.states = team.step(
        dt,
        time,
        positions,
        group.auto ? -1 : selected,
        current,
        heading,
      );
      group.phase = team.complete
        ? "Route complete"
        : selected === 0
          ? "Lead the dive"
          : "Follow lead";
    }
    if (group.locked || group.auto) diver.copy(positions[selected]);
  };
  group.swap = (diver) => {
    if (group.locked || group.stage) return false;
    if (group.active) positions[group.selected].copy(diver);
    group.selected = (group.selected + 1) % 5;
    if (group.active) diver.copy(positions[group.selected]);
    group.followLook = 0;
    return true;
  };
  return group;
}

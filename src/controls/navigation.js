import * as T from "three";
import { isletFootprint } from "../sites/baja.js";

export const regions = [
  "Samae San",
  "Rayong",
  "Koh Chang",
  "Chumphon",
  "Koh Tao",
  "Losin",
  "North Andaman",
  "South Andaman",
  "Baja California Sur",
  "Central Atolls",
  "North Komodo",
];
export function region(site) {
  if ([0, 1, 2, 3, 24, 25, 26].includes(site.index)) return "North Andaman";
  if (site.sea === "Andaman Sea") return "South Andaman";
  return site.index === 7 ? "Koh Tao" : site.region;
}

// A harbour and a stretch of open water are added outside the dive area.
// Route from the current position to the berth, entry buoy or open passage
// using an eight-way graph over navigable water and a hull clearance margin.
function plan(start, end, bound, clear) {
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function sight(a, b) {
    const n = Math.ceil(distance(a, b) / 2.5);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      if (!clear(a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])))
        return false;
    }
    return true;
  }
  if (sight(start, end)) return [end];
  const adjacent = [
    [5, 0],
    [5, 5],
    [0, 5],
    [-5, 5],
    [-5, 0],
    [-5, -5],
    [0, -5],
    [5, -5],
  ];
  const pending = [{ p: [...start], g: 0, f: 0 }],
    visited = new Set();
  while (pending.length) {
    let best = 0;
    for (let i = 1; i < pending.length; i++)
      if (pending[i].f < pending[best].f) best = i;
    const node = pending[best];
    pending[best] = pending[pending.length - 1];
    pending.pop();
    const [x, z] = node.p,
      key = Math.round(x) * 10000 + Math.round(z);
    if (visited.has(key)) continue;
    visited.add(key);
    if (distance(node.p, end) < 10 && sight(node.p, end)) {
      const route = [end];
      let cursor = node,
        prev = node;
      while (cursor) {
        if (!sight(cursor.p, route[0]) && cursor !== node)
          route.unshift(prev.p);
        prev = cursor;
        cursor = cursor.parent;
      }
      return route;
    }
    for (const [dx, dz] of adjacent) {
      const next = [x + dx, z + dz];
      if (
        Math.max(Math.abs(next[0]), Math.abs(next[1])) > bound ||
        !clear(...next)
      )
        continue;
      if (visited.has(Math.round(next[0]) * 10000 + Math.round(next[1])))
        continue;
      const g = node.g + Math.hypot(dx, dz);
      pending.push({
        p: next,
        g,
        f: g + distance(next, end) * 1.24,
        parent: node,
      });
    }
  }
  return [];
}

export function createNavigation(site, floor, collide, scene) {
  const vessel = scene.getObjectByName("Dive boat");
  const xy = site.boat,
    buoy = [...xy],
    harbor = site.dock;
  const extent = site.radius + 62;
  const probe = new T.Vector3();
  const turnRate = 1.28;
  let route = [],
    nextSite = null,
    castingOff = false,
    departAhead = false;
  const nav = {
    yaw: 0,
    speed: 0,
    pilot: "",
    bound: extent,
    docked: false,
    anchored: true,
    get castingOff() {
      return castingOff && !this.anchored;
    },
    buoy,
  };
  function point(x, z, pad) {
    if (site.coastBlocked(x, z, pad) || floor(x, z) > -2.7) return false;
    if (site.index === 45 && isletFootprint(x, z, pad)) return false;
    if ([3, 7].includes(site.index)) {
      probe.set(x, -0.95, z);
      collide(probe);
      if (Math.abs(probe.x - x) + Math.abs(probe.z - z) > 0.001) return false;
    }
    return true;
  }
  function clear(x, z) {
    if (!point(x, z, 3)) return false;
    for (let i = 0; i < 8; i++)
      if (
        !point(
          x + Math.cos((i * Math.PI) / 4) * 7,
          z + Math.sin((i * Math.PI) / 4) * 7,
          1.5,
        )
      )
        return false;
    return true;
  }
  const dockApproach = [harbor[0], harbor[1] + 27];
  const passages = [
    [-site.radius - 43, -Math.round(site.radius * 0.72)],
    [site.radius + 43, -Math.round(site.radius * 0.72)],
  ];
  function cancel() {
    route = [];
    nextSite = null;
    nav.pilot = "";
  }
  function dock() {
    cancel();
    xy[0] = harbor[0];
    xy[1] = harbor[1];
    nav.yaw = 0;
    nav.speed = 0;
    nav.docked = nav.anchored = true;
  }
  function depart() {
    nav.docked = nav.anchored = false;
    castingOff = true;
    departAhead = false;
  }
  nav.destination = (kind, siteToVisit) => {
    if (kind === "dock" && nav.docked) return;
    const side = siteToVisit && siteToVisit.index < site.index ? 0 : 1;
    const goal =
      kind === "dock" ? dockApproach : kind === "buoy" ? buoy : passages[side];
    const start = nav.docked || castingOff ? dockApproach : xy;
    const path = plan(start, goal, extent, clear);
    if (!path.length) return false;
    if (nav.docked) depart();
    route = path;
    if (kind === "dock") route.push([...harbor]);
    nextSite = siteToVisit;
    nav.pilot = kind;
    nav.anchored = false;
    return true;
  };
  nav.arrive = (from) => {
    const gate = passages[from.index < site.index ? 0 : 1];
    xy[0] = gate[0];
    xy[1] = gate[1];
    nav.yaw = Math.atan2(buoy[0] - xy[0], xy[1] - buoy[1]);
    nav.destination("buoy");
  };
  nav.anchor = () => {
    cancel();
    nav.speed = 0;
    nav.anchored = true;
  };
  nav.update = (dt, throttle, steer) => {
    // Steering alone should not cast off the mooring lines.
    if (nav.docked && !throttle) return;
    if (throttle || steer) {
      if (nav.docked) depart();
      if (castingOff && throttle) departAhead = throttle > 0;
      cancel();
      nav.anchored = false;
    }
    if (nav.castingOff) {
      const distance = dockApproach[1] - xy[1];
      if (distance >= 0.7) {
        nav.speed = T.MathUtils.lerp(
          nav.speed,
          -Math.min(4, distance * 1.45),
          1 - Math.exp(-dt * 3.2),
        );
        xy[1] -= nav.speed * dt;
        return;
      }
      nav.speed = 0;
      // The bow points at the beach while alongside. Turn in the clear
      // basin before handing a forward throttle back to the player. An
      // astern departure keeps backing out and a route sets its own yaw.
      if (!route.length) {
        const targetYaw = departAhead ? Math.PI : 0;
        const delta = targetYaw - nav.yaw;
        nav.yaw += T.MathUtils.clamp(delta, -turnRate * dt, turnRate * dt);
        if (Math.abs(delta) > turnRate * dt) return;
        if (!throttle) nav.anchor();
      }
      castingOff = false;
      return;
    }
    let target = throttle * (throttle < 0 ? 4 : 10);
    if (route.length) {
      const dx = route[0][0] - xy[0],
        dz = route[0][1] - xy[1],
        d = Math.hypot(dx, dz);
      const diff = Math.atan2(dx, -dz) - nav.yaw;
      const error = Math.atan2(Math.sin(diff), Math.cos(diff));
      nav.yaw += T.MathUtils.clamp(error, -turnRate * dt, turnRate * dt);
      target = Math.max(0, Math.cos(error)) ** 4 * Math.min(14, d * 0.99);
      if (d < 1.25) {
        route.shift();
        if (!route.length) {
          if (nextSite) return nextSite;
          if (nav.pilot === "dock") dock();
          else nav.anchor();
          return;
        }
      }
    } else
      nav.yaw +=
        steer * dt * (0.57 + 0.34 * Math.min(1, Math.abs(nav.speed) / 4));
    nav.speed = T.MathUtils.lerp(
      nav.speed,
      target,
      1 - Math.exp(-dt * (route.length ? 3.2 : 1.26)),
    );
    const sx = Math.sin(nav.yaw),
      sz = -Math.cos(nav.yaw);
    const x = xy[0] + sx * dt * nav.speed,
      z = xy[1] + sz * dt * nav.speed;
    if (Math.max(Math.abs(x), Math.abs(z)) > extent) nav.speed = 0;
    else if (
      route.length ||
      [-7, -3, 0, 3, 7].every((d) => point(x + d * sx, z + d * sz, 2.9))
    ) {
      xy[0] = x;
      xy[1] = z;
    } else nav.speed = 0;
    if (
      !castingOff &&
      nav.pilot === "" &&
      Math.hypot(x - harbor[0], z - harbor[1]) < 7.5
    )
      dock();
    return null;
  };
  nav.restoreMoorage = (x, z, yaw) => {
    if (
      ![x, z, yaw].every(Number.isFinite) ||
      Math.max(Math.abs(x), Math.abs(z)) > extent
    )
      return false;
    if (Math.hypot(x - harbor[0], z - harbor[1]) < 0.02) {
      castingOff = departAhead = false;
      dock();
      return true;
    }
    const isBuoy = Math.hypot(x - buoy[0], z - buoy[1]) < 0.02;
    if (
      !isBuoy &&
      ![-7, -3, 0, 3, 7].every((d) =>
        point(x + d * Math.sin(yaw), z - d * Math.cos(yaw), 2.9),
      )
    )
      return false;
    nav.anchor();
    castingOff = departAhead = false;
    nav.docked = false;
    xy[0] = x;
    xy[1] = z;
    nav.yaw = yaw;
    return true;
  };
  nav.transform = () => {
    vessel.position.x = xy[0];
    vessel.position.z = xy[1];
    site.boatHeading = nav.yaw;
    vessel.rotation.y -= nav.yaw;
  };
  nav.jump = (offset = 0) => {
    const c = Math.cos(nav.yaw),
      s = Math.sin(nav.yaw);
    for (const [lateral, aft] of [
      ...(offset ? [[offset, 11.35]] : []),
      [0, 11.35],
      [4.6, 6],
      [-4.6, 6],
      [5, 0],
      [-5, 0],
      [0, -11.5],
    ]) {
      const x = xy[0] + lateral * c - aft * s,
        z = xy[1] + lateral * s + aft * c;
      if (point(x, z, 0.6)) return [x, z];
    }
    return [...buoy];
  };
  nav.underHull = (x, z) => {
    const c = Math.cos(nav.yaw),
      s = Math.sin(nav.yaw),
      dx = x - xy[0],
      dz = z - xy[1];
    return (
      Math.abs(dx * c + dz * s) < 3.08 && Math.abs(-dx * s + dz * c) < 9.58
    );
  };
  nav.nearBoat = (p) => {
    const c = Math.cos(nav.yaw),
      s = Math.sin(nav.yaw),
      dx = p.x - xy[0],
      dz = p.z - xy[1];
    return (
      p.y > -2.35 &&
      Math.abs(dx * c + dz * s) < 5.5 &&
      Math.abs(-dx * s + dz * c) < 12.4
    );
  };
  nav.clearHull = (p, old, dt, pace) => {
    if (p.y <= -2 || !nav.underHull(p.x, p.z)) return;
    const c = Math.cos(nav.yaw),
      s = Math.sin(nav.yaw),
      dx = p.x - xy[0],
      dz = p.z - xy[1];
    const port = dx * c + dz * s,
      aft = -dx * s + dz * c;
    // Slide along the edge, including when rising directly below the keel.
    const side = 3.09 - Math.abs(port),
      end = 9.59 - Math.abs(aft);
    const atKeel = old.y <= -1.99;
    let x = 0,
      z = 0;
    if (atKeel) {
      p.y = -2;
      if (side < end)
        x = Math.sign(port || 1) * Math.min(side, dt * pace * 0.94);
      else z = Math.sign(aft || 1) * Math.min(end, dt * pace * 0.94);
    } else if (side < end) x = Math.sign(port || 1) * side;
    else z = Math.sign(aft || 1) * end;
    p.x += x * c - z * s;
    p.z += x * s + z * c;
  };
  return nav;
}

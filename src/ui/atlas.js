import {
  siteDots,
  countryOf,
  countries as atlasCountries,
  sitesForCountry,
  spreadDots,
  highlights,
} from "../sites/country-view.js";
import { shoalRecords } from "../sites/shoal-records.js";
import { fieldGuide } from "./field-guide.js";
import coast from "../../assets/maps/shoreline.txt";
import previews from "dive-previews";
import { region, regions } from "../controls/navigation.js";
import bajaCoast from "../../assets/maps/baja-shoreline.txt";
import atolls from "../../assets/maps/maldives-shoreline.txt";
import komodo from "../../assets/maps/komodo-shoreline.txt";
import { recordPath } from "../sites/site-record.js";
import { aspects, mapEvidence } from "../sites/site-scores.js";

let observer;
// Simplified outlines for the two small islands missing from Natural Earth.
// The passage between them remains open at the Cauldron map marker.
const shores = {
  Thailand: coast,
  Mexico: bajaCoast,
  Maldives: atolls,
  Indonesia:
    komodo +
    "M158 468L178 449 215 452 239 445 273 451 303 443 313 456 292 469 287 491 269 495 247 483 216 487 203 506 176 499 169 477Z M323 433L338 417 333 395 361 372 390 380 396 391 416 390 435 405 418 419 392 420 374 434 346 428 340 442Z",
};
const starPath = Array.from(
  { length: 5 },
  (_, i) =>
    `M${i * 20 + 10} 1.2l2.85 5.62 6.15.98-4.45 4.43.98 6.23L${i * 20 + 10} 15.6l-5.53 2.86.98-6.23L${i * 20 + 1} 7.8l6.15-.98Z`,
).join("");
function evidence(row, choice, site) {
  const entry = mapEvidence(site);
  const value = entry.score.toFixed(1);
  const fill = Math.round(Number(value) * 20) + "%";
  const id = "rating-" + site.index;
  const toggle = document.createElement("button");
  toggle.className = "siteScore";
  toggle.setAttribute(
    "aria-label",
    site.name + " map accuracy, " + value + " out of 5. Show assessment",
  );
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", id + "-detail");
  toggle.innerHTML = `<svg aria-hidden="true" viewBox="0 0 100 20">
      <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x2="100">
        <stop offset="${fill}" stop-color="currentColor"/>
        <stop offset="${fill}" stop-color="#3c5663"/>
      </linearGradient></defs>
      <path fill="url(#${id})" d="${starPath}"/>
    </svg>${value}<svg aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"/></svg>`;
  choice.append(toggle);
  const panel = document.createElement("div");
  panel.className = "assessment";
  panel.id = id + "-detail";
  panel.hidden = true;
  panel.innerHTML = `<div class="assessmentHead">Map accuracy <a href="https://github.com/kritinv/kritin-dive-thailand/blob/main/docs/sites/${recordPath(site)}" target="_blank" rel="noopener">Site sources ↗</a></div>
    <div class="measures">${Object.entries(aspects)
      .map(
        ([k, name]) =>
          `<div>${name}<b>${entry[k]}/5</b><i aria-hidden="true" style="--value:${entry[k] * 20}%"></i></div>`,
      )
      .join("")}</div>
    <p></p><span>A rating of 1 means the model is inferred. A 5 requires independent measurements. The stars average the four scores.</span>`;
  panel.querySelector("p").textContent = entry.note;
  row.append(panel);
  toggle.onclick = () => {
    if (panel.hidden)
      row.querySelector('.openLife[aria-expanded="true"]')?.click();
    panel.hidden = !panel.hidden;
    toggle.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) row.scrollIntoView({ block: "nearest" });
  };
}

// Representative regional centres, in longitude and latitude. The coastline
// is clipped from Natural Earth 1:10m land and the relief is illustrative.
const centres = {
  "Samae San": [100.96, 12.5, "west"],
  Rayong: [101.68, 12.43, "north"],
  "Koh Chang": [102.32, 11.89, "south"],
  Chumphon: [99.37, 10.46, "west"],
  "Koh Tao": [99.84, 10.08, "east"],
  Losin: [101.998, 7.332, "east"],
  "North Andaman": [97.75, 9.14, "south"],
  "South Andaman": [99.02, 7.48, "south"],
};
const type = (site) => {
  if (site.drift) return "Drift";
  if (site.index === 45) return "Sea lion colony";
  if (site.index === 46) return "Seamount";
  if (site.index === 47) return "Rocky reef";
  if (site.index === 42) return "Swim-through";
  if ([9, 10, 11, 40, 44].includes(site.index)) return "Wreck";
  if ([6, 2, 12, 18, 7, 0, 4, 5, 8, 32, 37].includes(site.index))
    return "Pinnacle";
  if ([3, 14, 19, 21, 24, 26, 27, 30, 43].includes(site.index))
    return "Boulders";
  if ([15, 17, 28, 29, 33, 35, 38, 39].includes(site.index))
    return "Coral garden";
  if ([1, 23, 31, 36, 41].includes(site.index)) return "Wall";
  return "Reef";
};
const maps = new Map();
function drawMap(country) {
  const mexico = country === "Mexico";
  if (maps.has(country)) return maps.get(country);
  const map = document.createElement("canvas");
  const w = (map.width = 1280),
    h = (map.height = 1440);
  const g = map.getContext("2d");
  g.scale(2, 2);
  const land = new Path2D(shores[country]);
  g.fillStyle = "#073443";
  g.fillRect(0, 0, 640, 720);
  g.lineJoin = "round";
  for (const [width, color] of [
    [149, "#09394a"],
    [96, "#0b4150"],
    [62, "#0c4852"],
    [36, "#11535c"],
    [20, "#135e66"],
    [10, "#257470"],
    [4, "#42958b"],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke(land);
  }
  g.fillStyle = mexico ? "#28635b" : "#28574c";
  g.fill(land);
  // Seeded fractal texture with directional relief across the land mask.
  let seed = 416;
  const rand = () =>
    ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
  const heights = new Float32Array(w * h);
  for (const step of [128, 64, 32, 16, 8, 4, 2]) {
    const stride = Math.ceil(w / step) + 1;
    const table = Float32Array.from(
      { length: stride * (2 + Math.ceil(h / step)) },
      rand,
    );
    const weight = Math.sqrt(step) * 0.12;
    for (let y = 0; y < h; y++) {
      const v = (y % step) / step,
        t = v * v * (3 - 2 * v);
      for (let x = 0; x < w; x++) {
        const u = (x % step) / step,
          s = u * u * (3 - 2 * u);
        const i = Math.floor(y / step) * stride + Math.floor(x / step);
        const a = table[i] + s * (table[i + 1] - table[i]);
        const b =
          table[i + stride] + s * (table[i + stride + 1] - table[i + stride]);
        heights[x + w * y] += weight * (a + t * (b - a) - 0.5);
      }
    }
  }
  const pixels = g.getImageData(0, 0, w, h),
    data = pixels.data;
  for (let j = 0; j < w * h; j++) {
    const i = 4 * j,
      z = heights[j],
      delta = z - (heights[j - w - 1] ?? 0);
    const onLand = data[i] === 40;
    const light = onLand
      ? Math.max(-0.31, Math.min(0.54, delta * 1.84 + 0.23 * z))
      : 0.051 * z;
    const grain = rand() * (onLand ? 12 : 6) - (onLand ? 6 : 3);
    if (mexico && onLand) {
      data[i] = 143 + z * 19;
      data[i + 1] = 108 + z * 13;
      data[i + 2] = 77 + z * 4;
    }
    for (let k = 0; k < 3; k++) data[i + k] = data[i + k] * (1 + light) + grain;
  }
  g.putImageData(pixels, 0, 0);
  g.strokeStyle = "#a9e0b184";
  g.lineWidth = 0.8;
  g.stroke(land);
  g.lineWidth = 0.55;
  g.strokeStyle = "#ccf4f125";
  for (let i = 0; i <= 720; i += 80) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, 720);
    g.moveTo(0, i);
    g.lineTo(640, i);
    g.stroke();
  }
  function label(text, x, y, angle, size, opacity) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.font = "600 " + size + "px Manrope,sans-serif";
    g.textAlign = "center";
    g.fillStyle = "rgba(197,236,230," + opacity + ")";
    g.fillText(text, 0, 0);
    g.restore();
  }
  if (country === "Maldives") {
    label("Rasdhoo", 164, 40, 0, 14, 0.86);
    label("M A L D I V E S", 124, 115, 0, 17, 0.84);
    label("Malé", 434, 44, 0, 13, 0.92);
    label("S O U T H   M A L É", 281, 151, 0, 13, 0.8);
    label("V A A V U   A T O L L", 404, 584, 0, 14, 0.85);
    label("I N D I A N   O C E A N", 172, 394, 0, 14, 0.66);
  } else if (country === "Indonesia") {
    label("I N D O N E S I A", 183, 114, 0, 17, 0.87);
    label("F L O R E S   S E A", 424, 202, 0, 14, 0.67);
    label("Gili Lawa Laut", 387, 404, 0, 12, 0.91);
    label("Gili Lawa Darat", 229, 471, 0, 12, 0.91);
    label("K O M O D O", 171, 645, 0, 15, 0.83);
  } else if (mexico) {
    label("M E X I C O", 175, 292, 0, 16, 0.91);
    label("La Paz", 258, 312, 0, 13, 0.98);
    label("Cabo San Lucas", 316, 563, 0, 12, 0.9);
    label("G U L F   O F", 490, 96, 0, 13, 0.7);
    label("C A L I F O R N I A", 490, 118, 0, 13, 0.7);
    label("P A C I F I C   O C E A N", 152, 600, 0, 13, 0.7);
  } else {
    label("T H A I L A N D", 241, 63, 0, 15, 0.65);
    label("G U L F   O F", 492, 320, 0, 13, 0.55);
    label("T H A I L A N D", 492, 343, 0, 13, 0.55);
    label("A N D A M A N   S E A", 47, 274, -Math.PI / 2, 13, 0.54);
    label("M A L A Y S I A", 397, 680, 0, 13, 0.57);
    label("Phuket", 124, 499, 0, 12, 0.82);
    label("Krabi", 267, 473, 0, 12, 0.82);
    label("Bangkok", 359, 34, 0, 12, 0.84);
  }
  maps.set(country, map);
  return map;
}
const arrow = '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>';
const boat =
  '<svg viewBox="0 0 24 24"><path d="M6 11V6h12v5M12 3v3m0 4v7m-7 1-3-5 10-3 10 3-3 5M2 20q2 2 5 0 2.5 2 5 0 2.5 2 5 0 3 2 5 0"/></svg>';

export function showAtlas(
  box,
  { site, aboard, select, sail, board, resume, action, country, show },
) {
  observer?.disconnect();
  const body = document.createElement("div");
  body.className = "atlasBody";
  box.append(body);
  body.innerHTML =
    '<div id="atlas"><div id="zones"></div></div><div id="regional"><div class="atlasMode" role="group" aria-label="Browse dive sites"><button type="button" data-view="top">Top dives</button><button type="button" data-view="regions">Regions</button><span class="totalSites" role="status"></span></div><div class="placeHead"></div><div id="destinations"></div><div class="regionFoot"></div></div>';
  const map = body.querySelector("#zones");
  const countries = [...box.querySelectorAll(".country button")];
  countries.forEach((button, i) => {
    button.onclick = () => {
      if (button.getAttribute("aria-pressed") !== "true")
        display(atlasCountries[i]);
    };
  });
  const dest = body.querySelector("#destinations"),
    head = body.querySelector(".placeHead");
  const footer = body.querySelector(".regionFoot");
  const active = region(site);
  let lastThai = countryOf(site) === "Thailand" ? active : "Koh Tao";
  const viewButtons = body.querySelectorAll(".atlasMode button");
  let selectedCountry = countryOf(site);
  let topDives = true,
    denseOnly = false;
  for (const b of viewButtons)
    b.onclick = () => {
      const next = b.dataset.view === "top";
      if (next === topDives) return;
      topDives = next;
      denseOnly = false;
      display(selectedCountry);
    };
  function visit(zone) {
    if (zone && selectedCountry === "Thailand") lastThai = zone;
    const all = sitesForCountry(selectedCountry, zone);
    const list = denseOnly
      ? all.filter((s) => shoalRecords[s.index]?.dense)
      : all;
    map
      .querySelectorAll("[data-region]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", b.dataset.region === zone),
      );
    body.querySelector(".totalSites").textContent =
      list.length + (list.length === 1 ? " site" : " sites");
    head.replaceChildren();
    if (!topDives) {
      const regionName = document.createElement("h2");
      regionName.textContent = zone;
      head.append(regionName);
    }
    const key = document.createElement("span");
    key.className = "scoreKey";
    key.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 20 20"><path d="m10 1 2.8 5.7 6.3.9-4.6 4.5 1.1 6.2L10 15.4l-5.6 2.9 1.1-6.2L.9 7.6l6.3-.9Z"/></svg>Map accuracy';
    key.title =
      "Select the stars on any site to see how the model matches its sources.";
    head.append(key);
    if (
      topDives &&
      all.some((s) => shoalRecords[s.index]?.dense) &&
      all.some((s) => !shoalRecords[s.index]?.dense)
    ) {
      const toggle = document.createElement("button");
      toggle.className = "schoolFilter";
      toggle.innerHTML = 'Dense schools<i aria-hidden="true"></i>';
      toggle.setAttribute("aria-pressed", String(denseOnly));
      toggle.title = "Only show sites with reports or images of dense schools";
      toggle.onclick = () => {
        denseOnly = !denseOnly;
        display(selectedCountry);
        head.querySelector(".schoolFilter").focus({ preventScroll: true });
      };
      head.append(toggle);
    }
    dest.replaceChildren();
    for (const o of list) {
      const rank = all.indexOf(o);
      const row = document.createElement("div");
      const playing = o.index === site.index;
      row.className = "siteRow" + (playing ? " playing" : "");
      dest.append(row);
      row.dataset.site = o.index;
      const choice = document.createElement("div");
      choice.className = "siteChoice";
      if (topDives) choice.dataset.rank = rank + 1;
      row.append(choice);
      const preview = previews[o.index];
      const cover = preview
        ? '<img alt="" loading="lazy" src="' + preview + '">'
        : "<i></i>";
      const caption =
        '<span class="siteInfo"><strong>' +
        o.name +
        '</strong><span class="siteFacts">' +
        (topDives ? region(o) + " &nbsp;·&nbsp; " : "") +
        (topDives
          ? highlights.get(o.index)
          : (o.index === 6 ? "NW of Koh Tao" : type(o)) +
            " &nbsp;·&nbsp;" +
            o.maxDepth +
            "&nbsp;m") +
        "</span>" +
        "</span>";
      const route = region(o) === active && !playing;
      if (topDives) row.dataset.rank = rank + 1;
      action(
        cover +
          caption +
          (playing ? '<span class="diving">Here</span>' : route ? "" : arrow),
        () => (playing ? resume() : select(o)),
        "siteName",
        choice,
      );
      if (topDives)
        choice
          .querySelector(".siteName")
          .setAttribute(
            "aria-label",
            rank +
              1 +
              ". " +
              o.name +
              " · " +
              region(o) +
              " · " +
              highlights.get(o.index),
          );
      choice.querySelector(".siteName").title =
        type(o) + " · " + o.maxDepth + " m";
      evidence(row, choice, o);
      fieldGuide(row, choice, o, show);
      const report = shoalRecords[o.index];
      if (report) {
        const record = document.createElement("a");
        record.className = "shoalLink";
        record.href = report.url;
        record.target = "_blank";
        record.rel = "noopener noreferrer";
        record.textContent = report.text + " ↗";
        if (denseOnly) row.append(record);
        else row.querySelector(".assessment").append(record);
      }
      if (route) action(boat + "Sail", () => sail("cross", o), "sail", row);
    }
    dest.scrollTop = 0;
    return list;
  }
  function fillFooter() {
    footer.replaceChildren();
    action(
      boat + (aboard ? "Return to mooring" : "Board boat"),
      () => (aboard ? sail("buoy") : board()),
      "",
      footer,
    );
    action(aboard ? "Back to boat" : "Resume dive", resume, "back", footer);
  }
  function showDots(list) {
    map.classList.add("topSites");
    const hint = document.createElement("div");
    hint.className = "dotHint";
    hint.hidden = true;
    function showLabel(dot, text) {
      hint.hidden = false;
      hint.textContent = text;
      hint.style.left =
        Math.max(
          hint.offsetWidth / 2 + 4,
          Math.min(map.clientWidth - hint.offsetWidth / 2 - 4, dot.offsetLeft),
        ) + "px";
      hint.style.top =
        (dot.offsetTop < 48
          ? dot.offsetTop + 16
          : dot.offsetTop - hint.offsetHeight - 14) + "px";
    }
    map.append(hint);
    let pinned;
    const dots = new Map();
    for (const o of list) {
      const b = document.createElement("button");
      b.className = "siteDot";
      b.dataset.site = String(o.index);
      b.setAttribute("aria-label", "Find " + o.name + " in list");
      b.innerHTML = "<i></i>";
      const row = dest.querySelector('[data-site="' + o.index + '"]');
      b.setAttribute("aria-controls", (row.id = "siteRow-" + o.index));
      if (site.index === o.index) b.setAttribute("aria-current", "location");
      const label = +row.dataset.rank + ". " + o.name;
      const preview = () => {
        showLabel(b, label);
      };
      const clear = () => {
        if (pinned) showLabel(pinned.b, pinned.label);
        else hint.hidden = true;
      };
      linkHighlight(b, row, "previewing");
      for (const node of [b, row]) {
        node.addEventListener("pointerenter", preview);
        node.addEventListener("pointerleave", clear);
        node.addEventListener("focusin", preview);
        node.addEventListener("focusout", clear);
      }
      b.onclick = () => {
        pinned?.row.classList.remove("chosen");
        pinned?.b.classList.remove("chosen");
        pinned = { b, row, label };
        preview();
        row.classList.add("chosen");
        b.classList.add("chosen");
        dest.scrollTop +=
          row.getBoundingClientRect().top -
          dest.getBoundingClientRect().top -
          8;
        row.querySelector(".siteName").focus({ preventScroll: true });
      };
      map.append(b);
      dots.set(o, b);
    }
    const country = sitesForCountry(selectedCountry);
    const land = new Path2D(shores[selectedCountry]);
    const probe = document.createElement("canvas").getContext("2d");
    const isWater = (x, y) => !probe.isPointInPath(land, x, y);
    function position() {
      if (!map.isConnected) return;
      const w = map.clientWidth,
        h = map.clientHeight;
      if (!w || !h) return;
      for (const { site, x, y } of spreadDots(country, w, h, isWater)) {
        const b = dots.get(site);
        if (!b) continue;
        b.style.left = x + "px";
        b.style.top = y + "px";
      }
      if (pinned) showLabel(pinned.b, pinned.label);
    }
    position();
    observer = new ResizeObserver(position);
    observer.observe(map);
  }
  function display(nextCountry) {
    observer?.disconnect();
    if (selectedCountry !== nextCountry) denseOnly = false;
    selectedCountry = nextCountry;
    map.classList.remove("topSites");
    for (const b of viewButtons)
      b.setAttribute(
        "aria-pressed",
        String((b.dataset.view === "top") === topDives),
      );
    fillFooter();
    countries.forEach((button, i) => {
      const current = atlasCountries[i] === selectedCountry;
      button.setAttribute("aria-pressed", String(current));
      button.classList.toggle("selected", current);
    });
    const sea = drawMap(selectedCountry);
    sea.id = "coastline";
    map.replaceChildren(sea);
    map.insertAdjacentHTML(
      "beforeend",
      '<div class="compassNorth"><span>N</span><svg viewBox="0 0 32 40"><path d="M16 2 28 34 16 27 4 34Z"/><path d="M16 2V27L4 34Z" fill="currentColor"/></svg></div>',
    );
    function pin(name, x, y, side) {
      const b = document.createElement("button");
      b.className = "pin " + side;
      b.style.left = x + "%";
      b.style.top = y + "%";
      b.innerHTML = "<i></i><span>" + name + "</span>";
      map.append(b);
      return b;
    }
    if (topDives) {
      if (
        !sitesForCountry(selectedCountry).some(
          (s) => shoalRecords[s.index]?.dense,
        )
      )
        denseOnly = false;
      showDots(visit(null));
    } else if (selectedCountry !== "Thailand") {
      const group = sitesForCountry(selectedCountry);
      visit(region(group[0]));
      for (const o of group) {
        const [u, v] = siteDots[o.index];
        const side = {
          45: "west",
          46: "east",
          47: "east",
          48: "west",
          49: "west",
          50: "east",
          51: "west",
          52: "east",
        }[o.index];
        const b = pin(o.name, u / 6.4, v / 7.2, side);
        const row = dest.querySelector('[data-site="' + o.index + '"]');
        b.dataset.site = o.index;
        if (site.index === o.index) b.setAttribute("aria-current", "location");
        b.onclick = () => (site.index === o.index ? resume() : select(o));
        linkHighlight(b, row, "previewing");
      }
    } else {
      for (const zone of regions) {
        if (!centres[zone]) continue;
        const [lng, lat, side] = centres[zone];
        const b = pin(zone, (lng - 96) * 12.5, ((14 - lat) / 9) * 100, side);
        b.dataset.region = zone;
        b.onclick = () => {
          if (b.getAttribute("aria-pressed") !== "true") visit(zone);
        };
      }
      visit(lastThai);
    }
  }
  display(country || countryOf(site));
}

function linkHighlight(pin, row, property) {
  for (const [source, target] of [
    [pin, row],
    [row, pin],
  ]) {
    source.onpointerenter = (e) => {
      if (e.pointerType !== "touch") target.classList.add(property);
    };
    source.onpointerleave = () => target.classList.remove(property);
    source.onfocusin = () => target.classList.add(property);
    source.onfocusout = () => target.classList.remove(property);
  }
}

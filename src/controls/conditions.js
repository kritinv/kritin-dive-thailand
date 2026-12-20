import { driftConditions } from "../sites/drift.js";
import { localMonth } from "../marine/encounters.js";
import { chartOffset } from "../sites/approach.js";
import { chumphonConditions } from "../sites/chumphon.js";
import { samaeSanConditions } from "../sites/samae-san.js";
import { bajaConditions } from "../sites/baja.js";
// Illustrative conditions for each site. Visibility is the approximate
// horizontal range at which object contrast has fallen to about one quarter.
// See docs/visibility.md for the local guide ranges behind each estimate.
// [visibility, current m/s, direction of flow, surface colour, sunlight, suspended particles]
const presets = [
  [24, 0.25, 180, 0x168bdc, 88, 38],
  [22, 0.28, 232, 0x19bbd6, 97, 23],
  [24, 0.34, 333, 0x0f99dc, 94, 30],
  [23, 0.22, 162, 0x149cb9, 81, 28],
  [19, 0.32, 206, 0x1162bf, 91, 43],
  [22, 0.36, 88, 0x196edd, 95, 31],
  [16, 0.14, 178, 0x077fea, 94, 32],
  [17, 0.25, 92, 0x2b83b6, 82, 49],
  [12, 0.19, 183, 0x34b7a8, 90, 63],
  [10, 0.16, 12, 0x3a6cae, 70, 72],
  [12, 0.12, 153, 0x288da6, 76, 61],
  [10, 0.09, 222, 0x4788af, 87, 50],
  [14, 0.18, 34, 0x1e7fe1, 92, 37],
  [16, 0.08, 91, 0x259ed8, 96, 42],
  [10, 0.14, 210, 0x1c89bf, 82, 48],
  [10, 0.04, 356, 0x44b0d6, 100, 26],
  [16, 0.21, 186, 0x1697ab, 88, 39],
  [10, 0.03, 296, 0x5ac4b0, 100, 38],
  [14, 0.12, 144, 0x298caa, 79, 48],
  [17, 0.11, 315, 0x12b6c3, 93, 33],
  [16, 0.15, 126, 0x26b2a2, 98, 47],
  [14, 0.18, 42, 0x3abfba, 90, 48],
  [12, 0.18, 353, 0x49c2d1, 96, 54],
  [10, 0.15, 182, 0x217f96, 78, 55],
  [25, 0.21, 119, 0x126ed0, 95, 25],
  [24, 0.14, 268, 0x2ebad7, 99, 28],
  [24, 0.32, 283, 0x1767be, 85, 23],
  [22, 0.28, 225, 0x0e8fdb, 91, 32],
  [19, 0.07, 59, 0x42d7c8, 99, 29],
  [17, 0.12, 355, 0x25c9bb, 91, 34],
  [10, 0.24, 135, 0x469ea9, 76, 71],
  [12, 0.21, 95, 0x309c98, 82, 59],
  [16, 0.23, 280, 0x3297d5, 87, 48],
  [10, 0.13, 125, 0x36b1a1, 95, 53],
  [14, 0.14, 175, 0x257eca, 96, 40],
  [13, 0.1, 275, 0x429eaf, 99, 61],
  [10, 0.21, 115, 0x288e9a, 88, 49],
  [19, 0.24, 145, 0x1b88ba, 93, 43],
  [20, 0.25, 275, 0x0e64c5, 96, 24],
  [20, 0.28, 230, 0x1753bc, 95, 28],
  [7, 0.38, 195, 0x43acaa, 91, 87],
];
Object.assign(
  presets,
  chumphonConditions,
  samaeSanConditions,
  bajaConditions,
  driftConditions,
);

// School size relative to a very busy day at this site. See docs/fish-density.md
// for the evidence and limits of each estimate. Seasonal presence is separate.
export const typicalFish = {
  0: 80, // Richelieu Rock
  1: 70, // Koh Bon West Ridge
  2: 70, // Koh Tachai Pinnacle
  3: 50, // Elephant Head Rock
  4: 60, // Hin Daeng
  5: 55, // Hin Muang
  6: 80, // Chumphon Pinnacle
  7: 75, // Sail Rock
  8: 75, // Shark Point
  9: 75, // King Cruiser Wreck
  10: 70, // HTMS Chang
  11: 65, // HTMS Sattakut
  12: 75, // Southwest Pinnacle
  13: 60, // White Rock
  14: 60, // Green Rock
  15: 55, // Japanese Gardens
  16: 60, // Shark Island
  17: 55, // Aow Leuk
  18: 60, // Hin Wong Pinnacle
  19: 55, // Laem Thian
  20: 60, // Koh Bida Nok
  21: 60, // Koh Bida Nai
  22: 60, // Anemone Reef
  23: 50, // Koh Dok Mai
  24: 60, // Christmas Point
  25: 65, // East of Eden
  26: 65, // Boulder City
  27: 60, // Racha Noi South Tip
  28: 55, // Koh Haa Lagoon
  29: 60, // Lak Siam
  30: 60, // Shark Fin Rock
  31: 55, // Koh Chan South Point
  32: 70, // Hin Phloeng
  33: 60, // Koh Talu
  34: 55, // Hin Luk Bat
  35: 60, // Hin Raab South
  36: 65, // Koh Ngam Yai
  37: 65, // Hin Pae
  38: 70, // Losin Northwest
  39: 70, // Losin South
  40: 60, // Hardeep
  41: 65, // Ran Ped
  42: 65, // Ran Gai
  43: 55, // Koh Rong Nang
  44: 55, // Twin Ships
  45: 70, // Los Islotes
  46: 75, // El Bajo
  47: 70, // El Cantil
  48: 70,
  49: 75,
  50: 65,
  51: 80,
  52: 60,
};

export function defaults(site) {
  const [visibility, current, bearing, color, sun, particles] =
    presets[site.index];
  const direction = Math.round(bearing / 5) * 5;
  return {
    visibility,
    current,
    direction,
    color,
    sun,
    night: false,
    particles,
    fish: 100,
    month: localMonth(
      Date.now(),
      site.utcOffset ?? (site.sea === "Gulf of California" ? -7 : 7),
    ),
    showcase: true,
    buoyancy: 0,
  };
}

export function conditionControls(container, site, settings, browse) {
  const specs = [
    ["fish", "Fish density", 0, 100, 1, "%"],
    ["visibility", "Visibility", 2, 50, 1, " m"],
    ["current", "Current speed", 0, 1.2, 0.01, " m/s"],
    ["direction", "Flow toward", 0, 355, 5, "°"],
    ["buoyancy", "Buoyancy drift", -18, 18, 1, " cm/s"],
    ["particles", "Particles", 0, 100, 1, "%"],
    ["sun", "Sunlight", 15, 100, 1, "%"],
  ];
  container.innerHTML =
    '<div class="row"><small>Conditions</small><button id="done" aria-label="Close conditions">✕</button></div><h2>' +
    site.name +
    "</h2>";
  const sliders = [];
  const lighting = document.createElement("div");
  lighting.className = "toggleLife timeOfDay";
  lighting.setAttribute("role", "group");
  lighting.setAttribute("aria-label", "Dive lighting");
  lighting.innerHTML = `<button type="button" data-lighting="day">
    <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>Day dive</button>
    <button type="button" data-lighting="night"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.6 15A9 9 0 0 1 9 3.4 9 9 0 1 0 20.6 15Z"/><path d="M16 3v5m-2.5-2.5h5"/></svg>Night dive</button>`;
  container.append(lighting);
  const lightingButtons = lighting.querySelectorAll("button");
  function displayLighting() {
    for (const button of lightingButtons)
      button.setAttribute(
        "aria-pressed",
        String((button.dataset.lighting === "night") === settings.night),
      );
    container.querySelector("[data-sunlight]").hidden = settings.night;
  }
  for (const button of lightingButtons)
    button.onclick = () => {
      settings.night = button.dataset.lighting === "night";
      displayLighting();
    };
  const wildlife = document.createElement("div");
  wildlife.className = "encounterControls";
  wildlife.innerHTML = `<div class="lifeHead"><span>Wildlife</span><button type="button" id="whatToSee">What to see <span aria-hidden="true">›</span></button></div>
  <div class="toggleLife" role="group" aria-label="Wildlife mode">
    <button type="button" data-mode="showcase">Showcase</button>
    <button type="button" data-mode="seasonal">Seasonal</button>
  </div>
  <label id="monthRow">Dive month<select id="month"></select></label>`;
  container.append(wildlife);
  const month = wildlife.querySelector("#month");
  const modes = wildlife.querySelectorAll("[data-mode]");
  wildlife.querySelector("#whatToSee").onclick = browse;
  const months =
    "January February March April May June July August September October November December".split(
      " ",
    );
  months.forEach((name, i) => month.add(new Option(name, String(i + 1))));
  function displayMode() {
    for (const b of modes)
      b.setAttribute(
        "aria-pressed",
        String((b.dataset.mode === "showcase") === settings.showcase),
      );
    month.parentElement.hidden = settings.showcase;
    month.value = String(settings.month);
    month.disabled = settings.showcase;
    const visitors = settings.showcase
      ? "All local encounters are enabled."
      : "Visitors vary by dive and season.";
    note.textContent = `${visitors} Typical schools here are estimated at ${typicalFish[site.index]}% of a very busy day.`;
  }
  for (const button of modes)
    button.onclick = () => {
      settings.showcase = button.dataset.mode === "showcase";
      displayMode();
    };
  month.onchange = () => {
    settings.month = Number(month.value);
    month.blur();
  };
  sliders.push(displayMode);
  for (const [key, label, min, max, step, unit] of specs) {
    const row = document.createElement("label");
    if (key === "sun") row.dataset.sunlight = "";
    row.innerHTML =
      label +
      '<output></output><input type="range" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '">';
    const slider = row.querySelector("input"),
      value = row.querySelector("output");
    const resetFish = key === "fish" ? document.createElement("button") : null;
    if (resetFish) {
      resetFish.type = "button";
      resetFish.className = "typicalFish";
      resetFish.textContent = "Typical " + typicalFish[site.index] + "%";
      resetFish.title = "Use the site's estimated fish density";
      resetFish.onclick = (event) => {
        event.preventDefault();
        settings.fish = typicalFish[site.index];
        display();
      };
      row.insertBefore(resetFish, slider);
    }
    const offset = key === "direction" ? chartOffset(site) : 0;
    const display = () => {
      const shown = offset ? (settings[key] + offset) % 360 : settings[key];
      const amount = (key === "current" ? shown.toFixed(2) : shown) + unit;
      const typical =
        key === "fish" && settings.fish === typicalFish[site.index];
      if (resetFish) resetFish.hidden = typical;
      value.value = typical ? "Typical · " + amount : amount;
      slider.value = shown;
      slider.setAttribute("aria-label", label);
      slider.setAttribute("aria-valuetext", value.value);
    };
    slider.oninput = () => {
      const input = Number(slider.value);
      settings[key] = offset ? (input - offset + 360) % 360 : input;
      display();
    };
    sliders.push(display);
    display();
    container.append(row);
  }
  const note = document.createElement("p");
  sliders.push(displayLighting);
  displayLighting();
  displayMode();
  const reset = document.createElement("button");
  reset.textContent = "Reset site conditions";
  reset.onclick = () => {
    Object.assign(settings, defaults(site));
    sliders.forEach((fn) => fn());
  };
  const display = document.createElement("div");
  display.className = "row quality";
  display.innerHTML = 'Render quality <button id="quality"></button>';
  const power = document.createElement("div");
  power.className = "row power";
  power.innerHTML =
    'Battery Saver <button type="button" role="switch" id="savePower" aria-label="Battery Saver"></button>';
  container.append(display, power, note, reset);
}

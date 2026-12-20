// The background is the current scene, captured before presenting the menu.
const icons = {
  gear: "M8 3l-6 4 3 5 2-1v10h10V11l2 1 3-5-6-4q-4 6-8 0ZM12 6v8",
  share:
    "M9.5 14.5l5-5m-6.6 1L5 13.4a4.5 4.5 0 0 0 6.4 6.4l2.8-2.8M10 7l2.8-2.8a4.5 4.5 0 0 1 6.4 6.4l-2.9 2.9",
  chart: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16",
  sites:
    "M5 9a7 7 0 1 1 14 0q0 5-7 13Q5 14 5 9zM9.6 9a2.4 2.4 0 1 0 4.8 0 2.4 2.4 0 1 0-4.8 0",
  boat: "M4 18l-2-7 10-3 10 3-2 7M6 10V5h12v5M12 5V2M12 8v7M2 20q2 2 5 0t5 0 5 0 5 0",
  surface:
    "M2 15q2 2 5 0t5 0 5 0 5 0M2 20q2 2 5 0t5 0 5 0 5 0M12 12V2m-5 5 5-5 5 5",
  macro: "M3 10a7 7 0 1 1 14 0 7 7 0 1 1-14 0M15 15l6 6M10 7v6M7 10h6",
  conditions: "M3 5h12m3 0h3M3 12h3m3 0h12M3 19h10m3 0h5M15 3v4M9 10v4M16 17v4",
  log: "M5 3h15v18H5q-2 0-2-2V5q0-2 2-2ZM7 3v18M11 8h5M11 12h3",
  restart: "M4 11a8 8 0 1 1 1 6M4 5v6h6",
  keys: "M2 5h20v14H2zM6 9h.5m3 0h.5m3 0h.5m3 0h.5M6 12h.5m3 0h.5m3 0h.5m3 0h.5M9 15h6",
  play: "M7 4l12 8-12 8z",
  back: "M20 12H4m7-7-7 7 7 7",
};
const controls = [
  ["Swim", "W A S D"],
  ["Follow dive lead", "P"],
  ["Ascend / descend", "E / Q or ↑ ↓"],
  ["Look around", "Drag"],
  ["Turn / tilt", "← → / I K"],
  ["Hold for scooter · W faster, S brake", "Shift"],
  ["Change swim speed", "R"],
  ["Camera / light", "Space or V / L"],
  ["Find wildlife", "/ or Z"],
  ["Species facts", "Click / tap"],
  ["Dive gear", "O"],
  ["Push / strike within reach", "X"],
  ["Blow a bubble ring", "."],
  ["Drop / recover regulator", "N"],
  ["Flood / clear mask", "U"],
  ["Save photo / log", "C / J"],
  ["Fish log", "Shift + J"],
  ["Copy dive link", "Y"],
  ["Hide display", "H"],
  ["Dive sites", "M"],
  ["Preview map", "Hold Tab"],
  ["Interactive map", "T"],
  ["Clip in / release on drift dives", "Enter"],
  ["Entry / landmarks", "0 / 1–5"],
  ["Site highlight", "6"],
  ["Descent line / bombs / ray", "7 / 8 / 9"],
  ["Surface / board", "B / G"],
  ["Stop / dock boat", "X / K"],
  ["Steer / throttle", "A D / W S"],
  ["Walk on deck", "W A S D"],
  ["Take / leave helm", "G"],
  ["Engine", "I"],
  ["Walk off the stern", "W or ↑"],
  ["Auto walk and stride", "Enter"],
];
export function showPause(
  box,
  {
    site,
    zone,
    photo,
    time,
    deepest,
    found,
    aboard,
    ended,
    hp,
    menu,
    board,
    toggleAutopilot,
    following,
    jumpToBoat,
    conditions,
    share,
    restart,
    resume,
  },
) {
  box.className = "pauseView";
  box.innerHTML =
    '<div class="pauseScroll"><header><small></small><h1></h1><div class="diveStats"></div></header><div class="pauseChoices"></div></div><footer></footer>';
  const head = box.querySelector("header"),
    list = box.querySelector(".pauseChoices"),
    footer = box.querySelector("footer");
  head.style.backgroundImage =
    "linear-gradient(90deg,#06151fe6, #06151f38 95%),linear-gradient(0deg,#081e29,transparent 65%),url(" +
    photo +
    ")";
  head.querySelector("small").textContent =
    "Kritin Dive   /   " + zone + "   /   " + (ended ? "Dive ended" : "Paused");
  head.querySelector("h1").textContent = site.name;
  head.querySelector(".diveStats").innerHTML =
    "<b>" +
    time +
    "</b> elapsed <i></i><b>" +
    deepest +
    " m</b> max <i></i><b>" +
    found +
    " / " +
    site.points.length +
    "</b> spots";
  function button(icon, label, key, handler, container = list) {
    const el = document.createElement("button");
    el.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      icons[icon] +
      '"/></svg><span>' +
      label +
      "</span>" +
      (key ? "<kbd>" + key + "</kbd>" : "");
    if (key) el.dataset.shortcut = key === "Enter" ? key : "Key" + key;
    el.onclick = handler;
    container.append(el);
    return el;
  }
  function choices() {
    list.replaceChildren();
    if (!ended) button("chart", "Local chart", "T", () => menu("map"));
    button("sites", "Dive sites", "M", () => menu("sites"));
    if (!ended) {
      button(
        "boat",
        aboard ? "Giant stride" : "Board boat",
        aboard ? "Enter" : "G",
        board,
      );
      button("surface", "Surface", "B", jumpToBoat);
      button("macro", "Wildlife", "Z", () => menu("macro"));
      button("conditions", "Conditions", "F", conditions);
      const copy = button("share", "Copy dive link", "Y", async () => {
        if (await share())
          copy.querySelector("span").textContent = "Link copied";
      });
    }
    button("log", "Dive log", ended ? "" : "J", () => menu("log"));
    if (!ended) button("gear", "Dive gear", "O", () => menu("gear"));
    if (!ended && toggleAutopilot)
      button(
        "play",
        following ? "Stop autopilot" : "Start autopilot",
        "P",
        toggleAutopilot,
      );
    button("restart", "Restart dive", "", restart);
    footer.replaceChildren();
    if (!ended) {
      button("keys", "Controls", "", help, footer);
      button(
        "play",
        aboard ? "Return to boat" : "Resume dive",
        "",
        resume,
        footer,
      ).className = "primary";
    } else
      footer.textContent =
        (hp === 0 ? "0 HP." : "Tank empty.") + " Dive saved in your log.";
    box.querySelector(".pauseScroll").scrollTop = 0;
  }
  function help(event) {
    const keyboard = event.detail === 0;
    list.innerHTML =
      controls
        .concat(
          [9, 10, 11].includes(site.index)
            ? [["Wreck groupers", site.index === 11 ? "7 / 8" : "7"]]
            : [],
        )
        .filter(([, key]) => key !== "7 / 8 / 9" || site.index === 40)
        .concat(
          site.index === 42
            ? [["Cup wall / cave / Light Cave", "7 / 8 / 9"]]
            : [],
        )
        .map(([label, key]) => "<div>" + label + "<kbd>" + key + "</kbd></div>")
        .join("") +
      "<aside>" +
      site.description +
      "<br>Simulated terrain, air and depth. Never use for dive planning.<br><br>Kritin Dive · Founded by Kritin<br>M/V Kritin’s Fin &amp; Tonic</aside>";
    const trigger = footer.firstElementChild;
    const back = button(
      "back",
      "Back",
      "",
      (event) => {
        choices();
        if (event.detail === 0) footer.firstElementChild.focus();
      },
      footer,
    );
    trigger.replaceWith(back);
    if (keyboard) back.focus();
    box.querySelector(".pauseScroll").scrollTop = 0;
  }
  choices();
}

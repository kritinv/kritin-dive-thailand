const key = "kritin-gear";
const defaults = { suit: "#182330", mask: "#303e4c", fog: true };
const gear = { ...defaults };
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved)
    for (const k of ["suit", "mask", "fog"]) {
      if (
        k === "fog"
          ? typeof saved[k] === "boolean"
          : /^#[a-f0-9]{6}$/i.test(saved[k])
      )
        gear[k] = saved[k];
    }
} catch {}
export function fogEnabled() {
  return gear.fog;
}
export function dress(divers) {
  divers.setGear(gear);
  document.getElementById("maskRim").style.color = gear.mask;
}
export function outfitter(box, divers, action, resume) {
  box.className = "gearPanel";
  box.innerHTML = "<small>Kritin Dive</small><h1>Dive gear</h1>";
  function apply() {
    dress(divers);
    try {
      localStorage.setItem(key, JSON.stringify(gear));
    } catch {}
    for (const b of box.querySelectorAll("[data-swatch]"))
      b.setAttribute(
        "aria-pressed",
        String(gear[b.dataset.part] === b.dataset.swatch),
      );
    box.querySelector("#autoFog").checked = gear.fog;
  }
  for (const part of ["suit", "mask"]) {
    const field = document.createElement("fieldset");
    field.innerHTML =
      "<legend>" + (part === "suit" ? "Wetsuit" : "Mask frame") + "</legend>";
    box.append(field);
    for (const [name, color] of Object.entries({
      Graphite: defaults[part],
      Atlantic: "#185b90",
      Kelp: "#477758",
      Lagoon: "#08a195",
      Mango: "#ffa725",
      Ember: "#c94325",
      Orchid: "#904883",
      Pearl: "#cfede8",
    })) {
      const b = document.createElement("button");
      b.dataset.swatch = color;
      b.dataset.part = part;
      b.setAttribute("aria-label", part + " · " + name);
      b.title = name;
      b.style.backgroundColor = color;
      b.onclick = () => {
        gear[part] = color;
        apply();
      };
      field.append(b);
    }
  }
  box.insertAdjacentHTML(
    "beforeend",
    '<label><input type="checkbox" id="autoFog"> Occasional mask fog</label><p>Use U to clear your mask. Press V to see your wetsuit in third person.</p>',
  );
  box.querySelector("#autoFog").onchange = (e) => {
    gear.fog = e.target.checked;
    apply();
  };
  action("Restore defaults", () => {
    Object.assign(gear, defaults);
    apply();
  });
  action("Return to dive", resume, "primary");
  apply();
}

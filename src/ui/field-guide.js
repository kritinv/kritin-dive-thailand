import { groupedLife, likelihood } from "./sightings.js";
import { scientific, fieldMarks } from "./inspection.js";

export function fieldGuide(row, choice, site, show) {
  const guide = document.createElement("section");
  guide.id = "life-" + site.index;
  guide.className = "lifePanel";
  guide.hidden = true;
  row.append(guide);
  const tools = document.createElement("div");
  tools.className = "siteTools";
  tools.append(choice.querySelector(".siteScore"));
  choice.append(tools);
  const button = document.createElement("button");
  button.className = "openLife";
  button.setAttribute("aria-controls", guide.id);
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-label", "Wildlife at " + site.name);
  button.innerHTML =
    '<svg width="18" height="16" viewBox="0 0 24 20" aria-hidden="true"><path d="M6 10Q16 -1 23 10Q16 21 6 10L1 15V5Z"/><circle cx="17" cy="9" r=".8"/></svg> Wildlife';
  tools.append(button);
  button.onclick = () => {
    const open = guide.hidden;
    if (open) {
      if (!guide.childElementCount) populateLife(guide, site, show);
      for (const tab of row.parentNode.querySelectorAll(
        '.siteTools button[aria-expanded="true"]',
      ))
        tab.click();
    }
    guide.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    if (open) row.scrollIntoView({ block: "nearest" });
  };
}

export function populateLife(guide, site, show) {
  guide.innerHTML =
    '<input type="search" placeholder="Find a species or field mark" aria-label="Search possible encounters" autocomplete="off" spellcheck="false"><div class="lifeFilters"></div><p>Real-world sightings at this site. Unmarked species lack local frequency data. Showcase includes all listed wildlife.</p><div class="lifeResults"></div>';
  const [input, filters, , results] = guide.children;
  const groups = groupedLife(site).map(([title, list]) => [
    title,
    list.map((name) => [name, scientific(name), fieldMarks(name)]),
  ]);
  let active = "";
  for (const label of ["", ...groups.map(([title]) => title)]) {
    const b = document.createElement("button");
    b.textContent = label || "All";
    b.setAttribute("aria-pressed", String(!label));
    b.onclick = () => {
      active = label;
      for (const other of filters.children)
        other.setAttribute("aria-pressed", String(other === b));
      update();
    };
    filters.append(b);
  }
  function update() {
    const q = input.value.trim().toLowerCase();
    const lines = document.createDocumentFragment();
    for (const [title, entries] of groups) {
      if (active && active !== title) continue;
      const filtered = entries.filter((item) =>
        item.join(" ").toLowerCase().includes(q),
      );
      if (!filtered.length) continue;
      const h = document.createElement("h3");
      h.textContent = title + " · " + filtered.length;
      lines.append(h);
      for (const [name, latin, marks] of filtered) {
        const row = document.createElement("button");
        const main = document.createElement("span");
        main.textContent = name;
        if (latin && name !== latin) {
          const sub = document.createElement("em");
          sub.textContent = latin;
          main.append(sub);
        }
        if (marks) {
          const hint = document.createElement("span");
          hint.textContent = marks;
          hint.className = "lifeMark";
          main.append(hint);
        }
        const chance = document.createElement("span");
        chance.className = "lifeChance";
        chance.textContent = likelihood(site, name);
        chance.setAttribute(
          "data-known",
          String(chance.textContent !== "Unknown"),
        );
        row.onclick = () => show(name, site, row);
        row.append(main);
        if (chance.textContent !== "Unknown") row.append(chance);
        lines.append(row);
      }
    }
    if (!lines.childElementCount) lines.append("No matches at this site.");
    results.replaceChildren(lines);
    results.scrollTop = 0;
  }
  input.oninput = update;
  update();
}

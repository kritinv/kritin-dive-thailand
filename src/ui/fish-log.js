import { fishIndex, matchesFish, sourceCount } from "./fish-index.js";
import { localPhoto } from "./local-photos.js";
import { sites } from "../sites/sites.js";
import { habitat } from "../marine/thailand-habitats.js";
import { logEntry } from "./logbook.js";
import { fieldMarks, fieldNotes } from "./inspection.js";
import { natureNote } from "./nature-notes.js";

const fieldURL = "https://www.fishi-pedia.com/fishes/";
const archiveURL = "https://thai-scuba.com/wp/project/";
function el(tag, text, css) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (css) e.className = css;
  return e;
}
function link(text, url) {
  const a = el("a", text + " ↗");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}
function button(label, fn, css) {
  const b = el("button", label, css);
  b.type = "button";
  b.onclick = fn;
  return b;
}
function displayPhoto(parent, record, alt) {
  if (!record) return;
  const image = el("img");
  image.alt = alt;
  image.decoding = "async";
  parent.append(image);
  localPhoto(record).then((photo) => {
    if (!photo) image.remove();
    else image.src = photo.src;
  });
}
export function fishSightings(index, read = logEntry) {
  const sightings = new Map();
  for (const site of sites) {
    const saved = read(site);
    for (const label of [
      ...(saved.species || []),
      ...(saved.inspected || []),
    ]) {
      const record = index.byLabel.get(label);
      if (!record) continue;
      if (!sightings.has(record)) sightings.set(record, new Set());
      sightings.get(record).add(site.name);
    }
  }
  return sightings;
}

export function showFishLog(box, { site, resume, jump, menu, selected }) {
  const index = fishIndex(),
    seen = fishSightings(index);
  const highlight = (r) =>
    r.sites.has(site.index) ? (r.photo ? 0 : 1) : r.photo ? 2 : 3;
  const all = index.entries
    .slice()
    .sort(
      (a, b) => highlight(a) - highlight(b) || a.title.localeCompare(b.title),
    );
  const linked = selected && index.byLabel.get(selected);
  let filter = linked && !linked.fish ? "Other life" : "All fish";
  const filters = {
    "All fish": (r) => r.fish,
    "This site": (r) => r.sites.has(site.index),
    Seen: (r) => seen.has(r),
    Fishipedia: (r) => r.sheets.length > 0,
    "Thai Scuba": (r) => r.galleries.length > 0,
    "Other life": (r) => !r.fish,
  };
  box.className = "fishBook";
  box.innerHTML =
    '<header><h1>Fish log</h1><span class="bookCount"></span></header><div class="bookTools"><input type="search" id="fishLogSearch" placeholder="Search by name or species" aria-label="Search the fish log" autocomplete="off" spellcheck="false"><div class="bookFilters" role="group" aria-label="Filter the fish log"></div></div><div class="bookBody"><section><div class="bookStatus" role="status"></div><div class="bookList"></div></section><article></article></div><footer></footer>';
  const find = (selector) => box.querySelector(selector);
  const input = find("input"),
    list = find(".bookList"),
    detail = find("article");
  const fish = all.filter((r) => r.fish && r.sites.size);
  find(".bookCount").textContent =
    fish.filter((r) => seen.has(r)).length +
    " / " +
    fish.length +
    " fish entries logged";
  find("footer").append(
    button("Dive log", () => menu("log")),
    button("Resume dive", resume, "primary"),
  );
  for (const name of Object.keys(filters)) {
    const b = button(name, () => {
      filter = name;
      render();
    });
    find(".bookFilters").append(b);
  }
  let activeButton, shown;
  function select(row, b, opening = false) {
    if (activeButton) activeButton.setAttribute("aria-pressed", "false");
    activeButton = b;
    b.setAttribute("aria-pressed", "true");
    shown = row;
    detail.replaceChildren();
    const label = row.sites.get(site.index) || row.labels.values().next().value;
    const local = row.sites.has(site.index);
    const isSpecies =
      row.sheets.length ||
      row.galleries.length ||
      row.names.size ||
      (!row.fish && /^[A-Z][a-z]+ [a-z]+$/.test(row.id));
    const tags = [
      local ? site.name : row.sites.size ? "In game" : "Reference only",
    ];
    if (row.sheets.length) tags.push(habitat(row.id));
    if (seen.has(row)) tags.push("Seen");
    const status = el("small", tags.join("  ·  "));
    const head = el("div", null, "bookHead");
    head.append(status, el("h2", row.title));
    if (row.id !== row.title) head.append(el("em", row.id));
    else if (!isSpecies && row.fish)
      head.append(el("em", "Group identification"));
    detail.append(head);
    if (row.photo) {
      const fig = el("figure");
      displayPhoto(fig, row.photo, row.id);
      const credit = el("figcaption");
      if (!isSpecies) credit.append("Group example · ");
      if (/specimen/i.test(row.photo.title)) credit.append("Specimen · ");
      credit.append(
        link(row.photo.author, row.photo.source),
        " · ",
        link(row.photo.license, row.photo.licenseUrl),
      );
      fig.append(credit);
      detail.append(fig);
    } else {
      detail.append(el("p", "No confirmed local photograph.", "noPortrait"));
    }
    if (local) {
      const go = button("Jump to subject", () => jump(label), "bookJump");
      const message = el("div");
      message.id = "sightingStatus";
      message.role = "status";
      detail.append(go, message);
    }
    if (seen.has(row))
      detail.append(
        el("p", "Logged at " + [...seen.get(row)].join(" · "), "bookSeen"),
      );
    const marks = label && fieldMarks(label);
    const note = natureNote(row.title, row.id);
    if (marks) detail.append(el("p", marks));
    if (note) detail.append(el("p", note.text));
    if (label && row.fish) {
      const desc = fieldNotes({ name: label })[2];
      if (desc) detail.append(el("p", "In game · " + desc, "bookMeta"));
    }
    if (row.sites.size) {
      const locations = el("details");
      locations.append(
        el("summary", "Dive sites in game (" + row.sites.size + ")"),
        el(
          "p",
          sites
            .filter((s) => row.sites.has(s.index))
            .map((s) => s.name)
            .join(" · "),
        ),
      );
      detail.append(locations);
    }
    const aliases = [...row.names, ...row.ids].filter(
      (n) => n !== row.id && n.toLowerCase() !== row.title.toLowerCase(),
    );
    if (aliases.length)
      detail.append(
        el("p", "Also listed as " + aliases.join(" · "), "bookMeta"),
      );
    const refs = el("div", null, "bookRefs");
    if (note) refs.append(link("Field guide", note.url));
    if (row.sheets.length)
      refs.append(
        link("FishBase 06/2026", "https://www.fishbase.org/"),
        link("CC BY-NC 4.0", "https://creativecommons.org/licenses/by-nc/4.0/"),
      );
    row.sheets.forEach((slug, i) =>
      refs.append(
        link("Fishipedia" + (i ? " · alternate" : ""), fieldURL + slug),
      ),
    );
    for (const group of new Set(row.galleries))
      refs.append(link("Thai Scuba", archiveURL + group + "/"));
    if (isSpecies)
      refs.append(
        link(
          "Species records",
          "https://www.gbif.org/species/search?q=" + encodeURIComponent(row.id),
        ),
      );
    detail.append(refs);
    detail.scrollTop = 0;
    if (opening && matchMedia("(max-width: 700px)").matches) {
      box.classList.add("readingFish");
      const back = button(
        "‹  All results",
        () => {
          box.classList.remove("readingFish");
          b.focus({ preventScroll: true });
        },
        "backToFish",
      );
      detail.prepend(back);
      back.focus({ preventScroll: true });
    }
  }
  function render(preferred) {
    box.classList.remove("readingFish");
    for (const tab of find(".bookFilters").children)
      tab.setAttribute("aria-pressed", tab.textContent === filter);
    const matches = all.filter(
      (r) => filters[filter](r) && matchesFish(r, input.value),
    );
    const suffix =
      filter === "Fishipedia"
        ? " · " + sourceCount.thailand + " source entries"
        : filter === "Thai Scuba"
          ? " · " + sourceCount.archive + " archive names"
          : "";
    find(".bookStatus").textContent =
      matches.length.toLocaleString() +
      (matches.length === 1 ? " result" : " results") +
      suffix;
    list.replaceChildren();
    list.scrollTop = 0;
    shown = null;
    detail.replaceChildren();
    if (!matches.length) {
      const msg =
        filter === "Seen" && !input.value
          ? "Select a fish underwater or photograph it with C to log a sighting."
          : "Try another name or filter.";
      list.append(el("p", msg));
      return;
    }
    const first =
      preferred && matches.includes(preferred) ? preferred : matches[0];
    let cursor = 0;
    function more() {
      const rows = document.createDocumentFragment();
      const until = Math.min(matches.length, cursor + 50);
      for (; cursor < until; cursor++) {
        const r = matches[cursor];
        const row = button("", () => select(r, row, true));
        const info = el("span");
        info.append(el("b", r.title));
        if (r.id !== r.title) info.append(el("em", r.id));
        const thumb = el("span", null, "bookThumb");
        displayPhoto(thumb, r.photo, "");
        if (!r.photo) thumb.textContent = "—";
        row.append(thumb, info);
        if (seen.has(r)) {
          const tick = el("span", "✓", "logged");
          tick.setAttribute("aria-label", "Seen");
          row.append(tick);
        }
        rows.append(row);
        if (first === r) select(r, row, !!preferred);
      }
      list.append(rows);
    }
    list.onscroll = () => {
      if (
        list.scrollTop + list.clientHeight >= list.scrollHeight - 360 &&
        cursor < matches.length
      )
        more();
    };
    while (!shown && cursor < matches.length) more();
    if (preferred && activeButton) list.scrollTop = activeButton.offsetTop;
  }
  input.oninput = () => render();
  input.onkeydown = (e) => {
    if (e.key === "Enter" && activeButton && shown) activeButton.click();
  };
  render(linked);
}

// These are game weights for whether a visitor is present somewhere in the
// scene. They are not real dive forecasts. See docs/encounters.md for the
// survey denominators and the assumptions behind the different groups.
export function localMonth(now = Date.now(), offset = 7) {
  return new Date(now + offset * 3600000).getUTCMonth() + 1;
}

function chance(id, month, name, kind) {
  const spring = month >= 2 && month <= 4;
  switch (name) {
    case "California sea lion":
      return 1;
    case "Bottlenose dolphin":
      return 0.045;
    case "Munk's pygmy devil ray":
      return month >= 4 && month <= 7 ? 0.19 : 0.025;
    case "Humpback whale":
      return month <= 3 ? 0.06 : month === 12 || month === 4 ? 0.012 : 0;
    case "Box jellyfish":
      return month >= 10 ? 0.047 : month >= 7 || month === 1 ? 0.021 : 0.005;
    case "Cyanea jellyfish":
      return 0.023;
    case "White-spotted jellyfish":
      return 0.029;
    case "Sea nettle":
      return id === 39 && (month === 6 || month === 8) ? 0.046 : 0.026;
    case "Oceanic manta ray":
      if (id === 38) return 0.004;
      if (id === 1 || id === 2)
        return spring ? 0.165 : month >= 6 && month <= 9 ? 0.009 : 0.038;
      return spring ? 0.11 : 0.024;
    case "Whale shark":
      if (id === 6 || id === 7 || id === 12) {
        const peak = [4, 5, 10, 11].includes(month);
        return (id === 12 ? 0.61 : 1) * (peak ? 0.089 : 0.025);
      }
      if (id === 38 || id === 39) return 0.095;
      if (id === 0) return spring ? 0.044 : 0.018;
      return 0.022;
    case "Blacktip reef shark":
      return id === 17
        ? 0.24
        : id === 20 || id === 21
          ? 0.14
          : id === 16
            ? 0.047
            : 0.029;
    case "Leopard shark":
      return [8, 20, 21].includes(id) ? 0.078 : 0.032;
    case "Green sea turtle":
      return id === 17 ? 0.32 : id === 13 ? 0.18 : 0.108;
    case "Hawksbill turtle":
      if ([11, 13].includes(id)) return 0.014;
      return [8, 20, 21, 24, 25, 27, 28, 29].includes(id) ? 0.19 : 0.075;
    case "Tuna":
    case "Dogtooth tuna":
      return 0.091;
    case "Banded sea krait":
      return 0.073;
    case "Bluespotted ribbontail ray":
      return 0.25;
    case "Giant moray":
    case "White-eyed moray":
      return 0.35;
    case "Red lionfish":
    case "Devil firefish":
      return [9, 10, 11, 40, 44].includes(id) ? 0.28 : 0.114;
    case "Harlequin shrimp":
      return 0.084;
    case "Skunk cleaner shrimp":
    case "Durban dancing shrimp":
      return 0.52;
    case "Banded coral shrimp":
      return 0.4;
    case "Tiled sea star":
    case "Blue sea star":
    case "Maxima clam":
      return 0.92;
    case "Brown-marbled grouper":
      return [9, 10, 11, 40, 44].includes(id) ? 0.78 : 0.46;
  }
  if (kind === "macro")
    return /^(Phyllidia|Phyllidiella)/.test(name) ? 0.62 : 0.32;
  if (kind === "resident") return 0.84;
  return 1;
}

// One draw per encounter, with a separate stable draw for each hiding place
// of a moray. The count is independent of frame rate, camera and menu state.
// Changing season re-evaluates the same draws. A new dive gets a new seed.
export function createEncounters(site, settings, random = Math.random) {
  const id = site.index;
  function group(name, capacity, kind = "school", likelihood) {
    const roll = random(),
      cluster = random(),
      offset = random();
    const isJelly = kind === "jelly";
    const solitaryShelters = /moray/i.test(name);
    const shelters = solitaryShelters
      ? Array.from({ length: capacity }, () => random())
      : null;
    const visitor = kind === "baja" || /shark|oceanic manta|tuna/i.test(name);
    let month,
      selected = 0;
    function present(i = 0) {
      if (settings.showcase) return true;
      if (month !== settings.month) {
        month = settings.month;
        selected = likelihood ?? chance(id, month, name, kind);
      }
      return (shelters ? shelters[i] : roll) < selected;
    }
    function count() {
      if (settings.showcase) return capacity;
      if (!present()) return 0;
      if (isJelly && capacity > 1) return cluster < 0.09 ? 2 : 1;
      // Losin reports include simultaneous sightings. Keep the same chance
      // of a visit, then occasionally add a second animal to that visit.
      if (name === "Whale shark" && (id === 38 || id === 39) && capacity > 1)
        return cluster < 0.16 ? 2 : 1;
      if (name === "Blacktip reef shark")
        return Math.min(capacity, cluster < 0.61 ? 1 : cluster < 0.9 ? 2 : 3);
      return capacity;
    }
    return {
      count,
      present,
      // Passing animals enter along the same terrain-checked lane at a
      // different point in their journey. The dense schools stay coordinated.
      get offset() {
        return !settings.showcase && visitor ? (offset - 0.5) * 71 : 0;
      },
    };
  }
  return {
    group,
    get key() {
      return settings.showcase ? 0 : settings.month;
    },
  };
}

import { driftEntries } from "./drift.js";
import { chumphonEntries } from "./chumphon.js";
import { samaeSanEntries } from "./samae-san.js";
import { bajaEntries } from "./baja.js";
import { routes } from "./routes.js";

// A point identifies the closest modeled landmark to a published descent
// feature. It never identifies a real anchor or a measured mooring location.
// A line can be documented even when there is no reliable landmark match.
// The game position is always approximate. Missing points retain open water.
function reported(point, note, ...sources) {
  return { point, note, line: true, basis: "reported", sources };
}
function inferred(id, note, ...sources) {
  return {
    point: null,
    line: false,
    note,
    basis: "inferred",
    sources: [...routes[id].sources, ...sources],
  };
}

const kohTaoLines = "https://conservationdiver.com/moorings/";
function historicLine(id, note) {
  return { ...inferred(id, note, kohTaoLines), line: true };
}

export const entries = {
  ...chumphonEntries,
  ...samaeSanEntries,
  ...bajaEntries,
  ...driftEntries,
  0: reported(
    0,
    "A buoy line at the southeast tip leads toward the eastern garden.",
    "https://diverace.com/dive-with-us-in-the-similan-islands-11-richelieu-rock/",
    "https://www.idcphuket.com/scuba-diving/richelieu-rock-surin/",
  ),
  1: inferred(1, "The boat drops you in open water off the west ridge."),
  2: reported(
    0,
    "The line leads toward the shallow dome on the main pinnacle.",
    ...routes[2].sources,
  ),
  3: {
    point: null,
    line: false,
    basis: "reported",
    note: "The boat drops you beside the granite for a descent without a fixed line.",
    sources: [
      "https://thailandliveaboards.com/thailand-dive-sites/similan-islands/elephant-head/",
    ],
  },
  4: inferred(4, "You approach the red coral wall from open water."),
  5: reported(
    0,
    "A western mooring provides a starting point along the ridge.",
    "https://www.idcphuket.com/scuba-diving/hin-muang-dive-site-ko-lanta/",
  ),
  6: reported(
    0,
    "Several lines serve the pinnacle. This descent heads toward the anemone beds.",
    "https://www.thefunkyturtle.com/blog/5-best-dive-sites-on-koh-tao/",
    ...routes[6].sources,
  ),
  7: reported(
    null,
    "A southern descent line has been described, away from the chimney openings.",
    "https://diveoneclub.com/en/dive-sites/sail-rock-koh-phangan-thailand",
  ),
  8: reported(
    0,
    "A line serves the first pinnacle near the north garden.",
    "https://www.padi.com/dive-site/thailand/shark-point-7/",
    "https://www.adventureclubthailand.com/shark-point-phuket/",
  ),
  9: reported(
    0,
    "The stern line brings the winch end of the ferry into view.",
    routes[9].sources[0],
    "https://www.kiwidivers.com/scuba-dive-packages/king-cruiser-wreck/",
  ),
  10: reported(
    4,
    "The bow line leads toward the ramp end of the tank landing ship.",
    routes[10].sources[0],
    "https://www.kohchangdivers.com/",
  ),
  11: reported(
    3,
    "Descend beside the southwest blocks, then follow the guide across the sand to the stern cannon.",
    "https://www.blackturtledive.com/koh-tao-dive-sites/htms-sattakut/",
    "https://www.private-scuba.com/destinations/asia/thailand/koh-tao/htms-sattakut.html",
    "https://kohtaothailand.com/dive-sites/htms-sattakut/",
    "https://bigbluelog.blogspot.com/2013/10/latest-news-october-2013.html",
    kohTaoLines,
  ),
  12: reported(
    0,
    "The main pinnacle line leads to the central crown.",
    "https://how2scuba.com/destinations/koh-tao/sites/southwest-pinnacle/",
  ),
  13: inferred(13, "You enter near the gap between the two reef sections."),
  14: inferred(14, "The descent approaches the granite from the south side."),
  15: historicLine(
    15,
    "The bay has several recorded moorings. This entry uses the sheltered garden side.",
  ),
  16: inferred(16, "You enter off the western ledge of the islet."),
  17: historicLine(
    17,
    "The bay has several recorded moorings. You start over open sand.",
  ),
  18: historicLine(
    18,
    "Older records list two lines on rock. This approach starts near the southern summit.",
  ),
  19: inferred(19, "You approach the northern gullies from the boat."),
  20: inferred(
    20,
    "The entry faces the sheltered southern bay before you move west.",
  ),
  21: inferred(
    21,
    "The descent starts off the eastern reef across from Fantasy Reef.",
  ),
  22: reported(
    0,
    "The mooring is described at the shallow northern end of the reef.",
    "https://www.kiwidivers.com/scuba-dive-packages/anemone-reef/",
  ),
  23: inferred(23, "You enter in open water off the east wall."),
  24: inferred(
    24,
    "Reports differ on the buoy. This entry uses an open-water drop by the granite.",
    "https://thailandliveaboards.com/thailand-dive-sites/similan-islands/christmas-point/",
    "https://www.idcphuket.com/scuba-diving/christmas-point-island-9/",
  ),
  25: inferred(
    25,
    "The descent starts on the eastern slope near the large coral head.",
  ),
  26: reported(
    0,
    "The northern mooring is one of two reported ways onto the boulder field.",
    "https://www.similandivingtours.com/dive-sites/similan-islands/boulder-city",
    "https://www.scubacat.com/fr/eco_portal/dive_sites/similans/Boulder_City.php",
  ),
  27: inferred(
    27,
    "The boat drops you beside the northern end of the granite chain.",
    "https://www.phuketdivetours.com/racha-noi-island/",
  ),
  28: reported(
    1,
    "Boats moor inside the lagoon. The coral head marks the game descent.",
    "https://www.diveandrelax.com/koh-lanta-dive-sites/diving-koh-haa/",
  ),
  29: inferred(29, "You enter off the middle of the long eastern reef."),
  30: inferred(
    30,
    "The descent begins on the sheltered side of the rock near the garden.",
  ),
  31: inferred(31, "You start off the bay before rounding the headland."),
  32: inferred(32, "The boat drops you off the saddle between the two peaks."),
  33: inferred(33, "You enter off the western shore near Hin Saphan."),
  34: reported(
    0,
    "Descend by the southern line over the anemone field at about 12 m.",
    "https://changdiving.com/en/dive-sites/hin-luk-bat/",
  ),
  35: reported(
    0,
    "Take the deeper line to the reef beside the leather coral garden. The second buoy hangs over shallow sand.",
    "https://changdiving.com/en/dive-sites/hin-raab-south/",
  ),
  36: inferred(
    36,
    "You start off the southern boulders below the island cliffs.",
  ),
  37: reported(
    0,
    "Use the southern line to approach the rocks. The four buoys are shown in estimated positions.",
    "https://guide.sensuidive.com/en/dive-site-hin-pae/",
    "https://sensuidive.com/divesites/",
  ),
  38: inferred(
    38,
    "The boat drops you over the northwest shelf within sight of the reef rock.",
  ),
  39: inferred(
    39,
    "The southern approach begins over the branching coral field.",
  ),
  40: reported(
    0,
    "Follow the black buoy line beside the bow, then swim over to the old chain.",
    "https://www.finearts.go.th/storage/contents/2024/09/file/9BvQ4F1Q9A2YImJinauyVhtiR5QWIhkM1hZKVaNO.pdf#page=3",
    "https://www.padi.com/dive-site/thailand/hardeep-suddhadip-wreck/",
    "https://divepattaya.com/ss-suddhadib-hardeep-wreck-dive-site/",
    "https://nolimitdive.com/explore-the-hardeep-wreck-in-samae-san/",
  ),
};

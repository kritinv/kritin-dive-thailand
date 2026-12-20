import { driftRoutes } from "./drift.js";
import { chumphonRoutes } from "./chumphon.js";
import { samaeSanRoutes } from "./samae-san.js";
import { bajaRoutes } from "./baja.js";
// Landmark indices refer to site.points. These scenic game tours are illustrative.
const illustrative =
  "The site references provide context for the landmarks. The five-stop order is illustrative.";

export const routes = {
  ...chumphonRoutes,
  ...samaeSanRoutes,
  ...bajaRoutes,
  ...driftRoutes,
  // Richelieu Rock
  0: {
    order: [1, 2, 3, 4, 0],
    note: "Circle the outer horseshoe from Satellite Rock, then cross the lagoon to the eastern garden.",
    sources: ["https://www.mvgiamani.com/thailand-dive-sites/richelieu-rock/"],
    basis: illustrative,
  },
  // Koh Bon West Ridge
  1: {
    order: [4, 3, 0, 1, 2],
    note: "From the coral heads, follow the south wall west past the cleaning station. Round West Horn to the northern slope.",
    sources: [
      "https://www.diveratlas.com/sites/koh-bon-west-ridge",
      "https://www.mvgiamani.com/thailand-dive-sites/koh-bon-koh-tachai-dive-sites/koh-bon-ridge/",
      "https://www.idcphuket.com/scuba-diving/ko-bon-west-ridge-surin/",
    ],
    basis:
      "One reported route starts along the southern wall and rounds the ridge to the north. The five game stops are approximate.",
  },
  // Koh Tachai Pinnacle
  2: {
    order: [1, 2, 3, 4, 0],
    note: "Cross the saddle to North Peak, then follow the fans back to the dome.",
    sources: [
      "https://www.mvgiamani.com/thailand-dive-sites/koh-bon-koh-tachai-dive-sites/koh-tachai-pinnacle/",
    ],
    basis: illustrative,
  },
  // Elephant Head Rock
  3: {
    order: [0, 1, 2, 3, 4],
    note: "Follow the southern channel to the window, turn east under the granite and continue north to the arch before rounding the outer blocks.",
    sources: [
      "https://www.padi.com/dive-site/thailand/elephant-head-rock-2/",
      "https://www.idcphuket.com/scuba-diving/elephant-head-rock-islands-7-8/",
      "https://www.bigbluedivingkhaolak.com/dive-site/elephant-head-rock-hin-pusa/",
    ],
    basis:
      "The southern approach, window and turn east follow published route descriptions. The final loop back around the granite is illustrative.",
  },
  // Hin Daeng
  4: {
    order: [1, 4, 3, 0, 2],
    note: "Start along the southwest drop, round the northern spur and finish among the three outcrops.",
    sources: [
      "https://www.mvgiamani.com/thailand-dive-sites/koh-haa-hin-daeng-hin-muang-dive-sites/hin-daeng/",
    ],
    basis: illustrative,
  },
  // Hin Muang
  5: {
    order: [0, 4, 3, 1, 2],
    note: "Follow the ridge east, then return over the saddle to the violet corals and shallow peak.",
    sources: [
      "https://www.mvgiamani.com/thailand-dive-sites/koh-haa-hin-daeng-hin-muang-dive-sites/hin-muang/",
    ],
    basis: illustrative,
  },
  // Chumphon Pinnacle
  6: {
    order: [0, 1, 2, 3, 4],
    note: "Head northeast from the anemones to the grouper ledge. Round the north pinnacle and return via the western arch to Barracuda Rock.",
    sources: [
      "https://www.blackturtledive.com/koh-tao-dive-sites/chumphon-pinnacle/",
      "https://www.underwaterclicks.com/diving-in-koh-tao-thailand/",
      "https://lotusdiving.com/chumphon-pinnacle/",
      "https://www.scubabirds.com/news/dive-sites-around-koh-tao-and-koh-samui-chumphon-pinnacle.html",
    ],
    basis:
      "Underwater Clicks places a grouper shelter to the northeast. Scuba Birds describes a northwest approach. The game uses the first account, the western passage reported by Lotus Diving and the southwest rocks described by Black Turtle Dive. The order is illustrative.",
  },
  // Sail Rock
  7: {
    order: [4, 3, 0, 1, 2],
    note: "Visit the two outer pinnacles, then follow the chimney from the lower opening past the window.",
    sources: ["https://www.blackturtledive.com/koh-tao-dive-sites/sail-rock/"],
    basis:
      "The guide describes both directions through the chimney. This circuit uses the upward sequence and adds the outer pinnacles.",
  },
  // Shark Point
  8: {
    order: [1, 4, 3, 2, 0],
    note: "Head south along the sand channel and return over the soft corals to the north garden.",
    sources: [
      "https://www.mvgiamani.com/thailand-dive-sites/shark-point-king-cruiser-and-koh-doc-mai/shark-point/",
    ],
    basis: illustrative,
  },
  // King Cruiser Wreck
  9: {
    order: [0, 1, 4, 3, 2],
    note: "Explore the stern winch and car deck, then come back from the anchors over the bridge and roof.",
    sources: [
      "https://www.phuket101.net/the-king-cruiser-wreck/",
      "https://www.idcphuket.com/scuba-diving/king-cruiser-phuket-wreck-diving/",
    ],
    basis: illustrative,
  },
  // HTMS Chang
  10: {
    order: [3, 4, 2, 1, 0],
    note: "Cross the tank deck to the ramp hatch and return past the wheelhouse to the flag.",
    sources: [
      "https://changdiving.com/en/dive-sites/htms-chang-wreck/",
      "https://thai-scuba.com/wp/project/chang-3d-gallery/",
    ],
    basis: illustrative,
  },
  // HTMS Sattakut
  11: {
    order: [3, 2, 1, 0, 4],
    note: "Start at the stern cannon, follow the ship to the bow gun and finish on Hin Pee Wee.",
    sources: [
      "https://www.blackturtledive.com/koh-tao-dive-sites/htms-sattakut/",
      "https://www.padi.com/dive-site/thailand/htms-sattakut/",
    ],
    basis:
      "Black Turtle Dive describes the stern-to-bow progression and continuation north to Hin Pee Wee. The passage stop and exact track are simulated.",
  },
  // Southwest Pinnacle
  12: {
    order: [4, 3, 2, 1, 0],
    note: "Cross the sand from the southern towers to Secret Pinnacle, then return to the anemone crown.",
    sources: [
      "https://islatortugadivers.com/en/dive-sites/southwest-pinnacles/",
    ],
    basis: illustrative,
  },
  // White Rock
  13: {
    order: [2, 4, 3, 1, 0],
    note: "Follow the garden south to the deep ledge, then return by the western boulders to Hin Kao.",
    sources: ["https://www.blackturtledive.com/koh-tao-dive-sites/white-rock/"],
    basis: illustrative,
  },
  // Green Rock
  14: {
    order: [1, 2, 3, 0, 4],
    note: "Look for triggerfish pits on the way to Blue Rock and return along the gully to Nang Yuan.",
    sources: [
      "https://www.thefunkyturtle.com/koh-tao-fun-diving/green-rock-dive-site/",
    ],
    basis: illustrative,
  },
  // Japanese Gardens
  15: {
    order: [4, 3, 2, 1, 0],
    note: "Trace the outer edge from the southern garden, then weave between coral heads toward the sandbar.",
    sources: [
      "https://www.blackturtledive.com/koh-tao-dive-sites/japanese-gardens/",
    ],
    basis: illustrative,
  },
  // Shark Island
  16: {
    order: [4, 3, 2, 1, 0],
    note: "Round the southern point and southeast slope before following the east side to the north garden.",
    sources: [
      "https://www.thefunkyturtle.com/koh-tao-fun-diving/shark-island-dive-site/",
    ],
    basis: illustrative,
  },
  // Aow Leuk
  17: {
    order: [2, 3, 1, 0, 4],
    note: "Cross the sand to Hin Ngam, then follow the opposite arm back into the bay.",
    sources: ["https://www.blackturtledive.com/koh-tao-dive-sites/aow-leuk/"],
    basis: illustrative,
  },
  // Hin Wong Pinnacle
  18: {
    order: [4, 2, 3, 1, 0],
    note: "Follow the western shelf north and return from the deep coral ledge along the central ridge.",
    sources: [
      "https://www.bigbluediving.com/koh-tao-dive-sites/hin-wong-pinnacle/",
    ],
    basis: illustrative,
  },
  // Laem Thian
  19: {
    order: [0, 1, 2, 3, 4],
    note: "Explore the northern gullies, round the cape and finish in the lee of the headland.",
    sources: ["https://www.blackturtledive.com/koh-tao-dive-sites/laem-thian/"],
    basis: illustrative,
  },
  // Koh Bida Nok
  20: {
    order: [1, 2, 3, 4, 0],
    note: "Follow Finger Reef north along the wall and return by the eastern plateau to the bay.",
    sources: [
      "https://www.mvgiamani.com/thailand-dive-sites/phi-phi-islands-dive-sites/koh-bida-nok/",
    ],
    basis: illustrative,
  },
  // Koh Bida Nai
  21: {
    order: [1, 2, 3, 4, 0],
    note: "Cross to Fantasy Reef and circle the southern shelf and west wall back toward the eastern slope.",
    sources: [
      "https://www.mvgiamani.com/thailand-dive-sites/phi-phi-islands-dive-sites/koh-bida-nai/",
    ],
    basis: illustrative,
  },
  // Anemone Reef
  22: {
    order: [3, 2, 1, 4, 0],
    note: "Leave the sand for the southern spur and climb past the western fans to the anemones.",
    sources: ["https://www.phuket101.net/anemone-reef/"],
    basis: illustrative,
  },
  // Koh Dok Mai
  23: {
    order: [0, 1, 2, 3, 4],
    note: "Follow the east wall north and round the west garden and outer boulders to the south corner.",
    sources: ["https://www.idcphuket.com/scuba-diving/ko-doc-mai-dive-site/"],
    basis: illustrative,
  },
  // Christmas Point
  24: {
    order: [2, 4, 3, 1, 0],
    note: "Follow the gully to the western drop and return across the saddle to the northeast pinnacle.",
    sources: ["https://www.padi.com/dive-site/thailand/christmas-point/"],
    basis: illustrative,
  },
  // East of Eden
  25: {
    order: [3, 4, 2, 1, 0],
    note: "Visit the southern fans, then pass the great coral head on the way to the northern staghorns.",
    sources: ["https://ksaliveaboard.com/divesite/east-of-eden/"],
    basis: illustrative,
  },
  // Boulder City
  26: {
    order: [0, 1, 3, 4, 2],
    note: "Leave the north blocks through the sand channel and turn back from the south blocks to the tower.",
    sources: [
      "https://luna-diving-thailand.com/dive-sites/similan-islands/boulder-city/",
    ],
    basis: illustrative,
  },
  // Racha Noi South Tip
  27: {
    order: [2, 3, 4, 1, 0],
    note: "Follow the fan garden down the south ridge and look for mantas on the return to the north ledge.",
    sources: [
      "https://www.divephukettoday.com/phuket-dive-sites/racha-noi/racha-noi-south-tip/",
    ],
    basis: illustrative,
  },
  // Koh Haa Lagoon
  28: {
    order: [3, 4, 2, 1, 0],
    note: "Pass through the sand gap to Island Four and return across the lagoon to Island Three.",
    sources: [
      "https://www.padi.com/dive-site/thailand/koh-ha-lagoon/",
      "https://lantadiver.com/diving-in-thailand/dive-sites-koh-lanta/diving-koh-haa/",
    ],
    basis: illustrative,
  },
  // Lak Siam
  29: {
    order: [2, 4, 3, 1, 0],
    note: "Follow the sea fans south to the drop and return north to the fire coral garden.",
    sources: [
      "https://www.diveandrelax.com/koh-lanta-dive-sites/diving-koh-rok/",
      "https://www.diveandrelax.com/wp-content/uploads/dive-site-maps/koh-rok-lak-siam-map-720x540-1.jpg",
    ],
    basis:
      "The Koh Rok sketch locates major reef features. The circuit connects the game landmarks and has no measured track.",
  },
  // Shark Fin Rock
  30: {
    order: [4, 3, 2, 1, 0],
    note: "Round the southeast wall toward the sand bank and return along the spurs to the staghorns.",
    sources: [
      "https://nolimitdive.com/ultimate-guide-to-shark-fin-rock-dive-site/",
    ],
    basis: illustrative,
  },
  // Koh Chan South Point
  31: {
    order: [0, 2, 4, 3, 1],
    note: "Follow the fans to the southern spur and turn back past the fallen cliff slabs.",
    sources: [
      "https://www.divecentrepattaya.com/News/koh-chan-samae-san-thailand-dive-sites-review/",
    ],
    basis: illustrative,
  },
  // Hin Phloeng
  32: {
    order: [1, 2, 4, 3, 0],
    note: "Cross the southern saddle between the two slopes and finish above Fire Rock.",
    sources: [
      "https://www.divecentrepattaya.com/News/rayong-pinnacles-dive-trip/",
    ],
    basis: illustrative,
  },
  // Koh Talu
  33: {
    order: [1, 0, 2, 3, 4],
    note: "Follow the rocks beneath the cliffs and round the cape toward the eastern coral heads.",
    sources: [
      "https://www.tourismthailand.org/Attraction/ko-talu",
      "https://www.wisatathailand.id/images/booklet/Diving-Passport-in-Ko-Samet_low.pdf#page=8",
    ],
    basis: illustrative,
  },
  // Hin Luk Bat
  34: {
    order: [1, 2, 3, 4, 0],
    note: "Circle the northern crown and slip through the west cut toward the anemones.",
    sources: [
      "https://thai-scuba.com/wp/project/hin-luk-bat-gallery/",
      "https://localdivers-koh-chang.com/dive-sites/",
    ],
    basis: illustrative,
  },
  // Hin Raab South
  35: {
    order: [4, 3, 2, 1, 0],
    note: "Trace the sand to the southern drop and circle back to the leather coral garden.",
    sources: ["https://changdiving.com/en/dive-sites/hin-raab-south/"],
    basis: illustrative,
  },
  // Koh Ngam Yai
  36: {
    order: [1, 3, 2, 4, 0],
    note: "Visit the sand beyond the southern boulders and follow the western spur back toward the cliff.",
    sources: ["https://guide.sensuidive.com/en/dive-site-ko-ngam-yai/"],
    basis: illustrative,
  },
  // Hin Pae
  37: {
    order: [4, 3, 2, 1, 0],
    note: "Start over the deep rubble and circle the reef past the western sea whips.",
    sources: ["https://divewithfin.com/sites/thailand/chumphon/hin-pae"],
    basis: illustrative,
  },
  // Losin Northwest
  38: {
    order: [2, 3, 4, 1, 0],
    note: "Follow the western ridge out to the fans and return over the table corals.",
    sources: [
      "https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00130/full",
      "https://www.freedomdive.com/en/dive_location/losin",
    ],
    basis:
      "The survey describes habitats in different reef sectors. The northwest stop order is illustrative.",
  },
  // Losin South
  39: {
    order: [1, 2, 3, 4, 0],
    note: "Round the south rim, then rise over the western flats into the branching coral field.",
    sources: [
      "https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00130/full",
      "https://www.freedomdive.com/en/dive_location/losin",
    ],
    basis:
      "The survey describes habitats in different reef sectors. The southern stop order is illustrative.",
  },
  // Hardeep · SS Suddhadib
  40: {
    order: [0, 1, 2, 3, 4],
    note: "Trace the steamer from the bow chain past the Cathedral and engine room to the aft cabin.",
    sources: [
      "https://thai-scuba.com/wp/project/suddhadib-3d-gallery/",
      "https://seafari.co.th/wreck-diving-pattaya/hardeep-wreck-diving-thailand/",
    ],
    basis:
      "The gallery informs the hull layout. Interior connections and the five-stop sequence are simulated.",
  },
};

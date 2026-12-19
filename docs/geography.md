# Dive regions and entry points

The selector groups short boat trips into eight Thai regions and one in Baja California Sur. In **Regions**, pins represent regions. Each local model uses horizontal axes in metres with depth increasing downwards. The charts rotate Hardeep and El Bajo to match the modeled bearings. A boat crossing between scenes compresses distance and time. The small pier is a fictional return harbour. It is separate from the offshore drop where a dive begins.

## 6 · Chumphon Pinnacle

[Big Blue Diving](https://www.bigbluediving.com/koh-tao-dive-sites/chumphon-pinnacle-dive-site/) and [Isla Tortuga Divers](https://islatortugadivers.com/en/dive-sites/chumphon-pinnacle/) describe an offshore site northwest of Koh Tao. The selector groups the pinnacle with Chumphon by name and adds an offshore label. The site is commonly reached by boat from Koh Tao. The approximate summit line is beside the modeled anemone garden.

## 11 · HTMS Sattakut

[PADI](https://www.padi.com/dive-site/thailand/htms-sattakut/) and [Black Turtle Dive](https://www.blackturtledive.com/koh-tao-dive-sites/htms-sattakut/) place the wreck west of Koh Tao. The suggested chart route follows the stern toward the bow and Hin Pee Wee. A separate [HTMS Prab wreck off Chumphon](https://www.divessi.com/en/blog/caves_and_wrecks/dive-site-month-htms-prab-wreck-5389.html) is not among the playable scenes.

## How to audit a route

The [site register](sites/README.md) links the sources, entry notes and landmark order for each scene. [Entries](../src/sites/entries.js) distinguishes reports of lines from evidence for their position. [Approach coordinates](../src/sites/approach.js) identify the game attachments, including the black buoy at Hardeep. The [mooring search](../src/environment/ocean.js) places the stern near that point or the open-water approach, allowing room for the hull and swimmers. A shallow or obstructed approach can move the boat farther away.

The [chart](../src/ui/instruments.js) connects the stops with dashed segments to show their order. These segments show a suggested sequence. One dive leader swims the route. You can follow at your own pace or take a different path. Seasonal changes, currents, other vessels, the condition of moorings and the state of the wrecks can all change a real dive. No position, depth or route here is suitable for navigation or dive planning.

## Country view

[Top dives](../src/sites/country-view.js) uses one dot per game scene, including two Losin sectors. The layout follows the relative locations in the [Koh Tao survey map](https://pure.rug.nl/ws/portalfiles/portal/856546696/1-s2.0-S0141113621002610-main.pdf#page=4), the [Andaman map](https://www.regal-diving.co.uk/sites/default/files/pdfs/scuba-cat-dive-map.pdf#page=1) and [regional site records](sites/README.md). Neighbouring points move apart on small screens. The dots are illustrative and unsuitable for navigation. The [Map accuracy rating](site-scores.md) sorts each regional list, with alphabetical ties.

### Choosing the next dive

**Top dives** is the default. Each country has one editorial order across all regions. The order favours memorable encounters, interesting routes and a range of different environments. In Thailand the first two dives feature the soft coral and glassfish at Richelieu Rock and a wall of schooling fish at Chumphon Pinnacle. A chimney, a wreck, a branching coral forest and a cave follow among the next eight. In Baja the sea lion colony at Los Islotes comes first, followed by the open-water ridge at El Bajo and the canyons of El Cantil.

The order reflects what you can experience in this game. Sightings in the wild are uncertain. A change to the reconstruction score leaves the recommendations in place.

# Baja California Sur

These reconstructions use written site descriptions, survey tables and species accounts. No video frames have been reviewed for these three sites. See [the scene definitions](../src/sites/baja.js) for the local coordinates, route, entry and camera positions, and [Map evidence](site-scores.md) for the assessment criteria. All depths and positions in the game are illustrative.

The [southern Gulf study of Munk’s devil rays](https://link.springer.com/article/10.1007/s00227-023-04314-0), [La Paz dolphin study](https://pmc.ncbi.nlm.nih.gov/articles/PMC9123887/) and [Los Cabos wildlife calendar](https://www.visitloscabos.travel/blog/post/the-baja-marine-wildlife-calendar-whats-swimming-in-los-cabos-and-when/) cover different stretches of the coast. They inform the choice and timing of visitors. They give no encounter rate at a particular game waypoint. Showcase brings animals together that a diver might see on different visits or in different seasons.

The [El Bajo monitoring study](https://tos.org/oceanography/article/a-practical-approach-to-monitoring-marine-protected-areas-an-application-to-el-bajo-espiritu-santo-seamount-near-la-paz-mexico1) informs six regional fish models. They include Pacific creolefish, yellow snapper, scissortail damselfish, leopard grouper, king angelfish and finescale triggerfish. Nearby sites use this regional pool with different school mixes. Silversides represent a group seen at Los Islotes. The [Cabo Pulmo park account](https://conanp.gob.mx/conanp/dominios/cabo_pulmo/biodiversidad.php) informs the compact branching, massive and foliose shapes at El Cantil. The return docks are fictional. No Thai macro populations are reused here.

The [review queue](review-queue.md) lists prospective footage separately. The dimensions below are inputs to the [animal models](../src/marine/baja/). They do not describe measurements from dives at these waypoints.

| ID | Site | Primary guide | Local evidence and limits |
| --- | --- | --- | --- |
| 45 | Los Islotes | [California Diving News](https://cadivingnews.com/dive-spots/sea-of-cortez-enchanting-los-islotes/) | The account describes a sheltered southern approach, an eastern swim-through, sea lions and dense silversides. The game estimates the tunnel dimensions and rock contours. |
| 46 | El Bajo | [Cortez Club](https://cortezclub.com/dive-sites/) | The operator describes three peaks, anchoring over the flat central summit, schooling fish and a moray canyon. The game estimates the canyon position and the ridge between peaks. |
| 47 | El Cantil | [Adventures in Baja](https://adventuresinbaja.com/2021/11/02/cabo-pulmo-dive-sites/) | The guide describes north and south canyons sheltering reef fish. The scene covers a short section and adds an offshore channel for wildlife. |

## 45 · Los Islotes

The [sea lion model](../src/marine/baja/california-sea-lion.js) uses lengths from 1.12 to 1.82 m for juveniles and females, with a small group swimming by the south ledges.

**Layout and depth.** The southern anchorage faces a steep western cliff, low central ledges and the eastern passage. [DAN’s La Paz account](https://world.dan.org/alert-diver/article/la-paz/) describes two rocks with a channel between them and boulders at about 14 m beneath the arch. The 6 m game waypoint marks the swimmer’s path through the opening. The reference to sand at about 18 m in California Diving News concerns the anchorage. Neither account establishes the arch clearance or a 24 m boundary.

**Habitat and wildlife.** DAN describes orange cup corals inside the arch. California Diving News describes silversides near the surface, jawfish in sand and eels in crevices. [CONANP’s island bulletin](https://conanp.gob.mx/conanp/dominios/islasgc/BCS/ARCHIVOS/INSULARIO/pnaes0709.pdf#page=2) documents the resident colony. [NOAA’s California sea lion profile](https://www.fisheries.noaa.gov/species/california-sea-lion) informs body size and form. Individual animals, paths and spacing are simulated. [CONANP’s conservation notice](https://www.gob.mx/conanp/prensa/conanp-destaca-el-exito-en-la-conservacion-del-lobo-marino-de-california) describes seasonal access restrictions. The game does not model park permissions.

## 46 · El Bajo

The [devil rays](../src/marine/baja/munks-pygmy-devil-ray.js) measure about 0.89–1.27 m across the wings. The [dolphins](../src/marine/baja/bottlenose-dolphin.js) are 2.22–3.04 m long and also appear in the El Cantil scene.

**Layout and depth.** This is Marisla Seamount off La Paz, also called El Bajo Espíritu Santo. Cabo Pulmo has a different reef named El Bajo. [Baja Diving](https://bajadiving.com/isla-espiritu-santo/) and [Advanced Diver Magazine, page 78](https://advanceddivermagazine.com/_PDFORDER/isfg/14hsi/ADM%20ISSUE%2014.pdf#page=78) place the north, central and south crests at roughly 25–26, 15–16 and 21 m. The modeled crests are 25.5, 16.2 and 21.4 m. The route markers sit above them. [The seamount fish study](https://escholarship.org/content/qt8qp5w3f7/qt8qp5w3f7.pdf#page=70) gives a shallowest depth near 18 m, describes transects along a northwest–southeast axis and records a much deeper slope. The game aligns the crests north–south, spans about 222 m between the outer crests and cuts off the drop at 54 m.

**Habitat and wildlife.** Cortez Club describes a cleft with green morays and open-water schools of amberjacks and tuna. Fish censuses support seasonal variation. The [Smithsonian species account](https://biogeodb.stri.si.edu/sftep/en/thefishes/species/271) informs the form of Munk’s devil ray and [NOAA](https://www.fisheries.noaa.gov/species/common-bottlenose-dolphin) describes the common bottlenose dolphin. The ray pass and dolphin tracks draw on regional records. Neither establishes a regular route beside this peak.

## 47 · El Cantil

The [adult humpback model](../src/marine/baja/humpback-whale.js) is 13.5 m long. Its path runs outside the canyons.

**Layout and depth.** [Universidad Autónoma de Baja California Sur, table I, page 30](https://biblio.uabcs.mx/tesis/tesis/te3637.pdf#page=30) lists El Cantil as 1,438 m long over rock and coral, with a minimum depth of 5.9 m. Its maximum reads “15-5” in the table. Adventures in Baja and [the Cabo Pulmo dive guide](https://myscubadivinggearguide.com/scuba-diving-cabo-pulmo-mexico/) give about 15 m. The model represents roughly 180 m of reef. The eastward extension to 24 m gives large swimmers space beyond the reef. It has no surveyed counterpart in these references.

**Habitat and wildlife.** The guide describes shallow corals, crevices, morays, grunts and snappers. Their exact distribution in the canyons is unknown. The [Cabo Pulmo Ramsar record](https://conanp.gob.mx/conanp/dominios/ramsar/docs/sitios/FIR_RAMSAR/Baja_California_Sur/Parque%20Nacional%20Cabo%20Pulmo/Mexico%20Parque%20Nacional%20Cabo%20Pulmo%20RIS%20S%202008.pdf#page=9) covers the wider park. It supports regional bottlenose dolphin presence. [NOAA’s humpback account](https://www.fisheries.noaa.gov/species/humpback-whale) and [habitat report](https://media.fisheries.noaa.gov/2021-04/Biological%20Report_HWCH_081420_updated_508.pdf#page=14) inform size and migration. The nearby report of whale song in Adventures in Baja concerns another reef. A visible whale beside El Cantil is a scenic interpretation.

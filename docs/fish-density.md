# Typical school sizes

Every site starts in **Showcase** at **100%** fish density. Press **F** for **Conditions** and choose **Typical** for the site's estimated school size. Set **0%** to hide swimming groups. Change wildlife to **Seasonal** to vary the visitors as well.

**Reset site conditions**, switching sites, restarting a dive and reloading the page all restore Showcase and 100% density. Opening a shared dive link honours any explicit wildlife and fish settings for that dive. Reloading keeps the location and water settings.

The percentages scale the game's own [full populations](wildlife.md). For example, a school of 500 at 70% has 350 members. Small groups round to whole animals, so a solitary fish can still appear. [Seasonal encounters](encounters.md) decide which groups are present. A slider value of 70% says nothing about the chance of meeting a whale shark.

The [settings](../src/controls/conditions.js) use broad bands. Scattered fish and small groups suggest 50–55%, mixed reef activity 60–65%, and abundant or tightly packed schools 70–80%. These are illustrative choices relative to each scene's busy-day population. A higher percentage need not mean more fish than at another site. Visibility, framing and editing all affect how full a view looks. The sources lack repeated counts over known areas and seasons, so these values cannot establish real daily averages.

## Shoals along the approach

The 47 scenes outside Richelieu Rock include up to five extra schools between the submerged entry, the featured view and two chart landmarks. Richelieu has its own streams around the rock. These are artistic estimates for a busy Showcase dive. A count covers an entire scene. Only some of those fish will pass close enough to see at one time.

The [school placement code](../src/marine/fish/marine.js) allocates about 10% extra fish at sites with fewer than 20 populated reef patches and 14% elsewhere, capped at roughly 2,300. It skips a group when a lane cannot clear the modeled bottom or wreck envelope. Elephant Head Rock admits three of the five groups. All 47 scenes together gained 233 schools and 90,501 swimmers in the placement check.

Glassfish make up most of the extra Thai fish. Yellowstripe scad cross the Chumphon approach, while the Baja scenes use Pacific creolefish and scissortail damselfish, with silversides at Los Islotes. The added schools use the same density controls and seasonal rules as existing schools. No additional rare visitors are scheduled.

## Evidence for the estimates

The [site records](sites/README.md) link each scene to its timestamped observations. The table follows the [first twenty sites](references-gulf.md), [Andaman sites 20–29](references-andaman.md), [outer Gulf sites](references-outer-gulf.md) and [island and patrol boat additions](references-additions.md). Aquatic life outside a sampled frame can differ substantially.

Reports add context where video framing limits the view. [MV Giamani](https://www.mvgiamani.com/thailand-dive-sites/richelieu-rock/) describes schooling activity at Richelieu Rock. [Sairee Cottage](https://www.saireecottagediving.com/chumphon-pinnacle-thailand/) describes successive groups at Chumphon Pinnacle. [Dive Happy](https://divehappy.com/diving-htms-chang-and-alahambra-rock-march-2021/) places the dense gathering at HTMS Chang outside the tower. [Underwater Clicks](https://www.underwaterclicks.com/htms-sattakut-wreck-dive-koh-tao-thailand/) reports large schools at Sattakut, and [Seafari](https://seafari.co.th/wreck-diving-pattaya/hardeep-wreck-diving-thailand/) describes fish around Hardeep’s mast and hold. The [Losin evidence](fish.md) and [FreedomDIVE island guide](https://www.freedomdive.com/th/dive_location/ranped-rankai) do not resolve differences within each pair of scenes.

| ID | Site | Typical | Basis and uncertainty |
| --- | --- | ---: | --- |
| 0 | Richelieu Rock | 80% | Small schooling fish obscure the reef edge in the film. The operator also describes schooling around the rock. |
| 1 | Koh Bon West Ridge | 70% | The island chapter shows a packed school along the slope and looser fish farther out. The ridge location is uncertain. |
| 2 | Koh Tachai Pinnacle | 70% | The Tachai chapter shows many silvery fish near the bottom and small groups in branching coral. |
| 3 | Elephant Head Rock | 50% | The exposed granite channel has few visible fish. The later close-up follows a single animal. |
| 4 | Hin Daeng | 60% | Small fish are dispersed along the slope. Buffering makes the exact sample times uncertain. |
| 5 | Hin Muang | 55% | The sampled drop shows scattered individuals in blue haze. |
| 6 | Chumphon Pinnacle | 80% | Two films show dense banks passing the wall, and the operator reports successive schools. |
| 7 | Sail Rock | 75% | A tightly packed barracuda school fills a view, with separate passes by larger fish. |
| 8 | Shark Point | 75% | A yellow-striped school partly obscures a diver, with other views focused on individual animals. |
| 9 | King Cruiser Wreck | 75% | Schools pass over the wreck and smaller groups cluster around the ladder and deck fittings. |
| 10 | HTMS Chang | 70% | The tower can hold large schools outside, while the filmed passages have few visible fish. |
| 11 | HTMS Sattakut | 65% | Reports of abundant fusiliers contrast with loose groups around the guns in the films. |
| 12 | Southwest Pinnacle | 75% | Numerous small fish gather over the summit and a second school passes the rock. |
| 13 | White Rock | 60% | Butterflyfish gather on the slope, with scattered individuals behind the turtle. |
| 14 | Green Rock | 60% | Small groups, pairs and isolated anemonefish occupy the sampled reef. |
| 15 | Japanese Gardens | 55% | Scattered fish share the reef edge and sand. |
| 16 | Shark Island | 60% | The wide view shows scattered fish. The ray close-up gives little information on schools. |
| 17 | Aow Leuk | 55% | A small mixed reef group contrasts with open sand. |
| 18 | Hin Wong Pinnacle | 60% | A few fish appear near the fans. Close framing limits evidence for the surrounding water. |
| 19 | Laem Thian | 55% | Pairs and individuals occupy the close reef views. |
| 20 | Koh Bida Nok | 60% | A pair of butterflyfish and smaller reef fish appear in two views with different clarity. |
| 21 | Koh Bida Nai | 60% | Small blue fish gather near the wall. The short arch sequence shows little of the wider site. |
| 22 | Anemone Reef | 60% | Dark reef fish occupy the sponge outcrop. The summit is only partly visible. |
| 23 | Koh Dok Mai | 50% | Only a few silhouettes appear around the shaded ledge. |
| 24 | Christmas Point | 60% | Anemonefish shelter in a group and mixed fish spread over the plates. |
| 25 | East of Eden | 65% | Numerous loosely spaced fish pass above branching coral. |
| 26 | Boulder City | 65% | Fish crowd a crevice, with much looser spacing in the open water. |
| 27 | Racha Noi South Tip | 60% | Fish pass a diver in open water. The precise location relative to the pinnacles is uncertain. |
| 28 | Koh Haa Lagoon | 55% | Small fish appear beside a fan. The second view focuses on coral polyps. |
| 29 | Lak Siam | 60% | The regional film shows a single fish beside coral. The setting uses a mixed reef estimate because the exact site is uncertain. |
| 30 | Shark Fin Rock | 60% | Fish cluster near plates in a mixed-site film. A site photograph shows fewer fish at the crest. |
| 31 | Koh Chan South Point | 55% | Regional footage shows small patches in haze. The point itself is unconfirmed. |
| 32 | Hin Phloeng | 70% | A wider view shows many small fish above the slope beside whips and fans. |
| 33 | Koh Talu | 60% | A regional sequence shows a loose cloud of tiny fish between rocks. |
| 34 | Hin Luk Bat | 55% | Site photos show scattered fish over plates. The shared film shows little activity in the channel. |
| 35 | Hin Raab South | 60% | Photos show a concentration near one crest and scattered fish on the slope. |
| 36 | Koh Ngam Yai | 65% | Yellow-tailed fish gather along the channel. The location follows the film’s dive order. |
| 37 | Hin Pae | 65% | A loose jack school passes over smaller fish. The location follows the film’s dive order. |
| 38 | Losin Northwest | 70% | The reef film shows jacks and fish crowding coral heads. Both sectors use the same reef-wide estimate. |
| 39 | Losin South | 70% | The film shows open water and branching coral, with no reliable sector labels. Both sectors share the reef-wide evidence. |
| 40 | Hardeep · SS Suddhadib | 60% | The mast and hold attract groups, while filmed close-ups show few fish in heavy haze. |
| 41 | Ran Ped | 65% | The [site gallery](https://thai-scuba.com/wp/project/ko-ran-ped-gallery/) places schools of fusiliers off the southern slope. The count is an estimate. |
| 42 | Ran Gai | 65% | Shared island evidence supports mixed reef activity. The cave footage gives no independent school count. |
| 43 | Koh Rong Nang | 55% | A loose group passes over slabs near a sediment plume. |
| 44 | Twin Ships · T94 & T95 | 55% | The sinking film gives no underwater counts. A conservative Samae San estimate stands in pending evidence. |
| 45 | Los Islotes | 70% | [California Diving News](https://cadivingnews.com/dive-spots/sea-of-cortez-enchanting-los-islotes/) describes dense silversides in the shallows and scattered bottom fish in the sand. |
| 46 | El Bajo | 75% | [Cortez Club](https://cortezclub.com/dive-sites/) reports large amberjack and tuna schools. [Fish censuses](https://escholarship.org/content/qt8qp5w3f7/qt8qp5w3f7.pdf#page=70) sampled transects, so they cannot give a whole-scene population. |
| 47 | El Cantil | 70% | [Adventures in Baja](https://adventuresinbaja.com/2021/11/02/cabo-pulmo-dive-sites/) describes fish sheltering in two canyons. The game concentrates activity there and leaves more space outside. |
| 48 | Miyaru Kandu | 70% | [Meridis](https://www.meridis.de/en/diving-gb/cocogiri/dive-spots_dhonveli-gb) describes sharks passing the channel entrance on the incoming tide. The model leaves gaps along the wall. |
| 49 | Kandooma Thila | 75% | [DivePoint](https://divepoint-maldives.com/wp-content/uploads/2024/01/All-dive-sites-Rannalhi-compressed.pdf#page=36) reports many bigeye trevallies on the western tip. |
| 50 | The Cauldron | 65% | [Komodo Dive Center](https://www.komododivecenter.com/diving/dive-sites/) reports glassfish clustered above one bommie on the western approach. |
| 51 | Castle Rock | 80% | [Dive Komodo](https://travel.padi.com/dive-site/indonesia/castle-rock/) reports large gatherings of butterflyfish and a more sheltered area with batfish. |
| 52 | Hammerhead Point | 60% | [Rasdhoo assessment](https://sharkrayareas.org/wp-content/uploads/isra-factsheets/07WestIndianOcean/Eastern-Rasdhoo-Atoll-07WestIndianOcean.pdf#page=7) · Moderate school size for the return reef. Seasonal separately limits hammerheads. |

### Concentrations at individual features

The [school reports](shoal-records.md) guided a further 10,038 placements across 16 scenes. The additions include snapper by Koh Bon’s west horn, yellowtail barracuda at HTMS Sattakut, bigeye and pickhandle barracudas at Koh Bida Nai, silversides in the shallows at Los Islotes and generic tuna over the eastern drop at El Bajo. The [placement code](../src/marine/fish/marine.js) uses the local terrain to find open water. Species, spacing and numbers are interpretations when a source describes an unidentified group.

The atlas **Dense schools** filter highlights 21 scenes where a report or image suggests abundant, tightly grouped or large schools. Some reports cover a pair of islands or a whole reef. Other sites also have fish. A lower count or an unselected site does not establish that schools are rare.

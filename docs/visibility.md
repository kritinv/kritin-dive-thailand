# Visibility estimates

Each new dive starts with a site estimate in metres. A shared dive restores the visibility saved in its link. Showcase mode fills the schools independently of water clarity.

The estimates use local averages where operators give them. Where guides give ranges, the presets describe one plausible day. Some guides cover entire island groups or only the clearest months. These numbers cannot predict conditions for a real dive.

The [conditions menu](../src/controls/conditions.js) lets you adjust visibility separately from fish density and suspended particles. At the selected distance, the [water shader](../src/environment/water.js) gives the object about 27% weight in its blend with the surrounding water. Depth, lighting, colour absorption and background contrast also affect how far you can recognise a fish or a rock.

## Presets and guide ranges

The first link on each row supplies the range. Notes identify broader geographic estimates and examples where guide accounts differ. A plus sign means a guide also reports clearer days.

| ID | Dive | Game estimate (m) | Guide range (m) | Source and scope |
| --- | --- | ---: | ---: | --- |
| 0 | Richelieu Rock | 24 | 15–30+ | [MV Giamani](https://www.mvgiamani.com/thailand-dive-sites/richelieu-rock/) |
| 1 | Koh Bon West Ridge | 22 | 20–30 | [Diver Atlas](https://www.diveratlas.com/sites/koh-bon-west-ridge) · The preset sits toward the lower end of the ridge range because [Monkey Dive Thailand](https://www.monkeydivethailand.com/koh-bon) reports 10–30 m around Koh Bon. |
| 2 | Koh Tachai Pinnacle | 24 | 20–40+ | [MV Giamani](https://www.mvgiamani.com/thailand-dive-sites/koh-bon-koh-tachai-dive-sites/koh-tachai-pinnacle/) |
| 3 | Elephant Head Rock | 23 | 15–40 | [PADI](https://www.padi.com/dive-site/thailand/elephant-head-rock-2/) |
| 4 | Hin Daeng | 19 | 15–30 | [MV Giamani](https://www.mvgiamani.com/thailand-dive-sites/koh-haa-hin-daeng-hin-muang-dive-sites/hin-daeng/) |
| 5 | Hin Muang | 22 | 15–30 | [MV Giamani](https://www.mvgiamani.com/thailand-dive-sites/koh-haa-hin-daeng-hin-muang-dive-sites/hin-muang/) |
| 6 | Chumphon Pinnacle | 16 | 10–40 | [Black Turtle Dive](https://www.blackturtledive.com/koh-tao-dive-sites/chumphon-pinnacle/) · Lower part of the range. [Big Blue](https://www.bigbluediving.com/koh-tao-dive-sites/chumphon-pinnacle-dive-site/) gives a narrower 15–30 m range. [Diving in Thailand](https://divinginthailand.blog/diving/gulf-of-thailand/koh-tao/dive-sites/chumphon-pinnacle/) reports 10–15 m in plankton blooms. |
| 7 | Sail Rock | 17 | 10–40 | [Black Turtle Dive](https://www.blackturtledive.com/koh-tao-dive-sites/sail-rock/) |
| 8 | Shark Point | 12 | 5–20 | [MV Giamani](https://www.mvgiamani.com/thailand-dive-sites/shark-point-king-cruiser-and-koh-doc-mai/shark-point/) |
| 9 | King Cruiser Wreck | 10 | 5–25 | [Indepth Dive Centre](https://www.idcphuket.com/scuba-diving/king-cruiser-phuket-wreck-diving/) · The operator puts the average at about 10 m. [Phuket 101](https://www.phuket101.net/the-king-cruiser-wreck/) gives 5–20 m. |
| 10 | HTMS Chang | 12 | 5–20 | [Local Divers Koh Chang](https://localdivers-koh-chang.com/dive-sites/) · The HTMS Chang section covers the wreck. [Chang Diving](https://changdiving.com/en/dive-sites/htms-chang-wreck/) describes a clearer 15–25 m day. |
| 11 | HTMS Sattakut | 10 | 5–20 | [Funky Turtle](https://www.thefunkyturtle.com/koh-tao-fun-diving/htms-sattakut-wreck-dive-site/) · The 10 m preset also fits the 2–10 m range from [Black Turtle Dive](https://www.blackturtledive.com/koh-tao-dive-sites/htms-sattakut/). Funky Turtle reports a frequent thermocline around 18 m depth. One setting covers the whole wreck in the game. |
| 12 | Southwest Pinnacle | 14 | 5–20 | [Isla Tortuga Divers](https://islatortugadivers.com/en/dive-sites/southwest-pinnacles/) · Moderately clear day within a variable range. |
| 13 | White Rock | 16 | 10–20 | [Black Turtle Dive](https://www.blackturtledive.com/koh-tao-dive-sites/white-rock/) |
| 14 | Green Rock | 10 | 5–15 | [Funky Turtle](https://www.thefunkyturtle.com/koh-tao-fun-diving/green-rock-dive-site/) · Midpoint of the usual range. |
| 15 | Japanese Gardens | 10 | 2–20 | [Black Turtle Dive](https://www.blackturtledive.com/koh-tao-dive-sites/japanese-gardens/) · The operator gives 10 m as the average. |
| 16 | Shark Island | 16 | 5–20 | [Funky Turtle](https://www.thefunkyturtle.com/koh-tao-fun-diving/shark-island-dive-site/) |
| 17 | Aow Leuk | 10 | 5–10 | [Black Turtle Dive](https://www.blackturtledive.com/koh-tao-dive-sites/aow-leuk/) · At the top of the local operator’s range. [Diving in Thailand](https://divinginthailand.blog/diving/gulf-of-thailand/koh-tao/dive-sites/aow-leuk/) also describes clearer seasons. |
| 18 | Hin Wong Pinnacle | 14 | 10–20 | [Big Blue Diving](https://www.bigbluediving.com/koh-tao-dive-sites/hin-wong-pinnacle/) |
| 19 | Laem Thian | 17 | 10–20 | [Black Turtle Dive](https://www.blackturtledive.com/koh-tao-dive-sites/laem-thian/) |
| 20 | Koh Bida Nok | 16 | 5–20+ | [MV Giamani](https://www.mvgiamani.com/thailand-dive-sites/phi-phi-islands-dive-sites/koh-bida-nok/) |
| 21 | Koh Bida Nai | 14 | 5–20+ | [MV Giamani](https://www.mvgiamani.com/thailand-dive-sites/phi-phi-islands-dive-sites/koh-bida-nai/) |
| 22 | Anemone Reef | 12 | 5–20 | [Phuket 101](https://www.phuket101.net/anemone-reef/) |
| 23 | Koh Dok Mai | 10 | 5–15 | [Aloha Diving](https://alohadiving.com/koh-doc-mai) · Midpoint of the operator’s range. [Indepth Dive Centre](https://www.idcphuket.com/scuba-diving/ko-doc-mai-dive-site/) associates 5 m with strong current and 20 m with calm water. [Phuket 101](https://www.phuket101.net/koh-dok-mai/) gives 3–10 m. |
| 24 | Christmas Point | 25 | 15–30 | [PADI](https://www.padi.com/dive-site/thailand/christmas-point/) |
| 25 | East of Eden | 24 | 20–40 | [KSA Liveaboard](https://ksaliveaboard.com/divesite/east-of-eden/) |
| 26 | Boulder City | 24 | 20–30 | [Phuket Dive Center](https://luna-diving-thailand.com/dive-sites/similan-islands/boulder-city/) |
| 27 | Racha Noi South Tip | 22 | 10–40 | [Dive Phuket Today](https://www.divephukettoday.com/phuket-dive-sites/racha-noi/racha-noi-south-tip/) |
| 28 | Koh Haa Lagoon | 19 | 15–25 | [Lanta Diver](https://lantadiver.com/diving-in-thailand/dive-sites-koh-lanta/diving-koh-haa/) · Estimate for the lagoon from the Koh Haa group. |
| 29 | Lak Siam | 17 | 10–30+ | [Dive & Relax](https://www.diveandrelax.com/koh-lanta-dive-sites/diving-koh-rok/) · Estimate for Lak Siam from the Koh Rok islands. |
| 30 | Shark Fin Rock | 10 | 8–15 | [No Limit Dive](https://nolimitdive.com/ultimate-guide-to-shark-fin-rock-dive-site/) |
| 31 | Koh Chan South Point | 12 | 5–15 | [Pattaya Dive Centre](https://www.divecentrepattaya.com/News/koh-chan-samae-san-thailand-dive-sites-review/) · Estimate for South Point from Koh Chan as a whole. |
| 32 | Hin Phloeng | 16 | 15–30 | [Pattaya Dive Centre](https://www.divecentrepattaya.com/News/rayong-pinnacles-dive-trip/) · In season at the Rayong Pinnacles. [FreedomDIVE](https://www.freedomdive.com/en/dive_location/rayong-hin-ploeng) gives 5–15 m across the wider area. |
| 33 | Koh Talu | 10 | 5–15 | [FreedomDIVE](https://www.freedomdive.com/en/dive_location/rayong-hin-ploeng) · Midpoint of the regional range for Rayong. The guide includes Koh Talu. |
| 34 | Hin Luk Bat | 14 | 5–20 | [Local Divers Koh Chang](https://localdivers-koh-chang.com/dive-sites/) |
| 35 | Hin Raab South | 13 | 5–20 | [Local Divers Koh Chang](https://localdivers-koh-chang.com/dive-sites/) · Listed as Hin Rab South. |
| 36 | Koh Ngam Yai | 10 | 3–15 | [Sea-Ex](https://www.sea-ex.com/thailand/diving/dive-locations-chumphon.htm) · The preset falls midway through the overlap with the 5–20 m range from [Asia Dive Site](https://www.asiadivesite.com/thailand-dive-sites/chumphon/koh-ngam-yai.php). |
| 37 | Hin Pae | 19 | 5–30 | [Fin](https://divewithfin.com/sites/thailand/chumphon/hin-pae) |
| 38 | Losin Northwest | 20 | 20–30 | [Sea-Ex](https://sea-ex.com/thailand/diving/dive-locations-losin.htm) · The two island guides agree at 20 m. [FreedomDIVE](https://www.freedomdive.com/en/dive_location/losin) gives 10–20 m. |
| 39 | Losin South | 20 | 20–30 | [Sea-Ex](https://sea-ex.com/thailand/diving/dive-locations-losin.htm) · Both sectors share the island estimate. Neither this guide nor [FreedomDIVE](https://www.freedomdive.com/en/dive_location/losin) distinguishes the southern reef. |
| 40 | Hardeep · SS Suddhadib | 7 | 5–15 | [Seafari Pattaya](https://seafari.co.th/wreck-diving-pattaya/hardeep-wreck-diving-thailand/) · Seasonal range for the wreck. The preset uses the midpoint of the 6–8 m average reported in the [Thai Scuba survey](https://thai-scuba.com/wp/project/suddhadib-resurrection/). |
| 41 | Ran Ped | 9 | 3–10 | [Sea-Ex](https://www.sea-ex.com/thailand/diving/dive-locations-chumphon.htm) · [FreedomDIVE](https://www.freedomdive.com/en/dive_location/ranped-rankai) quotes 5–15 m across the two islands. |
| 42 | Ran Gai | 10 | 3–10 | [Sea-Ex](https://www.sea-ex.com/thailand/diving/dive-locations-chumphon.htm) · Also within the [FreedomDIVE](https://www.freedomdive.com/en/dive_location/ranped-rankai) 5–15 m range. The small difference from Ran Ped is a game setting. |
| 43 | Koh Rong Nang | 15 | 10–30 | [Pattaya Scuba Adventures](https://www.pattaya-scuba-adventures.com/scuba-diving-pattaya-thailand/pattaya-dive-sites-thailand/koh-rong-nang/) · The wider [Samae San area](https://www.freedomdive.com/en/dive_location/samaesarn) can have lower visibility. Sediment can obscure the bottom even in relatively clear water. |
| 44 | Twin Ships · T94 & T95 | 12 | 5–30 | [No Limit Dive](https://nolimitdive.com/t94-and-t95-shipwrecks-dive-samae-san/) · Conditions vary with tide and plankton. The surface footage of the sinking provides no underwater visibility measurement. |
| 45 | Los Islotes | 15 | 15–20 | [Underwater Atlas](https://underwateratlas.com/sites/los-islotes-baja-california/) · Typical site estimate. The atlas uses satellite chlorophyll for visibility, so this is not a direct underwater measurement. |
| 46 | El Bajo | 21 | 7 to >20 | [El Bajo Espíritu Santo fish censuses](https://escholarship.org/content/qt8qp5w3f7/qt8qp5w3f7.pdf#page=70) · Divers estimated visibility on descent in 1999–2004. The upper category was open ended. The 21 m preset represents a clear day. |
| 47 | El Cantil | 16 | 10–25 | [Blue Passion Baja](https://www.bluepassionbaja.com/faq) · Regional Cabo Pulmo estimate combining the cooler season and clearer months. Visibility at this canyon can vary independently. |
| 48 | Miyaru Kandu | 23 | 15–30 | [PADI](https://www.padi.com/dive-site/maldives/miyaru-kandu-2/) · Incoming tide scenario. |
| 49 | Kandooma Thila | 22 | 22 | [OcusDiver](https://www.ocusdiver.com/en/dive-sites/kandooma-thila) · The guide gives one value. |
| 50 | The Cauldron | 19 | 20–30 | [La Galigo](https://www.lagaligoliveaboard.com/diving/raja-ampat/dive-site/the-cauldron-dive-site-komodo/) · The reported range is for favourable conditions. The game includes slightly more suspended sand in the pass. |
| 51 | Castle Rock | 25 | 15–30 | [Indive](https://www.indive.io/sites/komodo/castle-rock) · Clear offshore water at the current split. |
| 52 | Hammerhead Point | 20 | 19 | [OcusDiver](https://www.ocusdiver.com/en/dive-sites/hammerhead-point) · The 20 m preset is close to the guide’s 19 m estimate. [Dive Sites](https://www.dive-sites.com/dive-sites/rasdhoo-madivaru/) gives a seasonal range of 15–30 m for Rasdhoo Madivaru. [Kuramathi Dive Club](https://kuramathidiveclub.com/dive-sites/) describes the dawn dive. |

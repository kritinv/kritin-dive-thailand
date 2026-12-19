# Reef fish from Thai surveys

These 16 models extend the [fish catalogue](fish.md) using regional checklists and local surveys. A checklist can establish a species’ presence in a region without locating it at every dive site. The map assignments are reconstructions. No numerical survey counts have been extrapolated to entire game maps.

## Identification and scale

The links below describe identification marks. The [individual models](../src/marine/fish/species/) specify length in metres, group size, motion, eligible site IDs and a preferred depth range. This table gives nominal lengths in centimetres and the number in a full-density group. Body sizes vary between individuals. Juvenile labels identify a life stage. The colours and head markings represent a single phase for species that change appearance with age or sex.

| Model | Identification | cm | Group | Field marks and behaviour |
| --- | --- | ---: | ---: | --- |
| Bengal sergeant | [*Abudefduf bengalensis*](https://fishesofaustralia.net.au/home/species/306) | 13.9 | 13 | Pale flanks, narrow dark bars and rounder tail lobes. |
| Lemon damsel | [*Pomacentrus moluccensis*](https://fishesofaustralia.net.au/home/species/2347) | 6.5 | 9 | Yellow body with paler fins. A small group hovers close to hard coral. |
| Neon damsel | [*Pomacentrus coelestis*](https://fishesofaustralia.net.au/home/species/2341) | 7.1 | 11 | Bright blue body and yellow tail, pelvic and anal fins. |
| Reticulate dascyllus | [*Dascyllus reticulatus*](https://fishesofaustralia.net.au/Home/species/348) | 7.2 | 14 | Dark shoulder and rear bars, dark fin margins and pale tail base. |
| Regal demoiselle | [*Neopomacentrus cyanomos*](https://fishesofaustralia.net.au/home/species/365) | 8.8 | 18 | Forked tail, dark shoulder spot and bright rear dorsal tip. |
| Juvenile black damselfish | [*Neoglyphidodon melas*](https://fishesofaustralia.net.au/Home/species/359) | 6.6 | 2 | The pale juvenile has a yellow back and dark lower fin markings. Adults turn dark. |
| Juvenile scarface damsel | [*Neoglyphidodon nigroris*](https://fishesofaustralia.net.au/home/species/360) | 6.4 | 2 | The juvenile has two black stripes on yellow and a small pectoral spot. |
| Pastel-green wrasse | [*Halichoeres chloropterus*](https://fishesofaustralia.net.au/home/species/231) | 16.2 | 2 | Male colour phase with pink cheek lines and an upper flank blotch. |
| Ocellate butterflyfish | [*Parachaetodon ocellatus*](https://fishesofaustralia.net.au/home/species/429) | 14.9 | 2 | Tall triangular dorsal, five ochre bars and an eyespot at the tail base. |
| Raccoon butterflyfish | [*Chaetodon lunula*](https://fishesofaustralia.net.au/home/species/421) | 16.7 | 2 | Dark mask with a white band behind it and diagonal markings on the flanks. |
| Blackwedged butterflyfish | [*Chaetodon falcula*](https://fishesofaustralia.net.au/Home/species/5549) | 15.9 | 2 | Two dark dorsal wedges above fine vertical lines. |
| Melon butterflyfish | [*Chaetodon trifasciatus*](https://fishesofaustralia.net.au/home/species/4835) | 12.6 | 2 | Fine purple oblique stripes, dark eye band and orange anal fin. |
| Regal angelfish | [*Pygoplites diacanthus*](https://fishesofaustralia.net.au/Home/species/658) | 20.9 | 1 | Dark-edged pale blue bars on orange and a yellow tail. |
| Brown tang | [*Zebrasoma scopas*](https://fishesofaustralia.net.au/home/species/2204) | 17.1 | 3 | Raised dorsal and anal fins, blue lines and a white caudal spine. |
| Allen’s damsel | [*Pomacentrus alleni*](https://fishesofaustralia.net.au/home/species/4954) | 6.6 | 10 | Blue body with a dark streak on the lower tail and yellow anal fin. |
| Cloudy dascyllus | [*Dascyllus carneus*](https://fishesofaustralia.net.au/home/species/5548) | 4.3 | 10 | Pale body, blue spots on the head, one dark shoulder band and black fin margins. |

The [Australian Museum](https://australian.museum/learn/animals/fishes/regal-demoiselle-neopomacentrus-cyanomos/) illustrates the regal demoiselle’s distinguishing shoulder spot. [Reef Life Survey](https://reeflife.org/species/halichoeres-chloropterus/) describes the male pastel-green wrasse’s head pattern.

The [placement code](../src/marine/fish/marine.js) tries one group for each eligible species. It favours branching, plate and massive corals, with a fallback to nearby reef terrain. The depth limits apply to the search for a starting point. A group can rise and descend as it moves. Small damselfish hover near shelter. Wrasses and grazers forage wider and dip toward the bottom. A site can omit a candidate if no route clears the reef. Check the [generated inventory](wildlife.md) for actual placements.

## 0, 1, 2, 3, 4, 5, 8, 9, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29 · North and South Andaman

[Satapoomin’s provisional checklist for southwestern Thailand](https://www.researchgate.net/publication/266171833_The_fishes_of_southwestern_Thailand_the_Andaman_Sea_-_a_review_of_research_and_a_provisional_checklist_of_species) supports the regional selection. The Indian Ocean fauna includes Allen’s damsel and cloudy dascyllus. The Gulf maps use neon damsels and reticulate dascyllus instead. The Andaman reef maps include pairs of blackwedged, melon and raccoon butterflyfish, the regal angelfish and brown tang where the habitat permits. The [Andaman fish catalogue](https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/30.html) also describes the regal demoiselle. At King Cruiser only that species from this set is eligible. The wreck assignment is inferred.

## 6, 7, 11, 12, 13, 14, 15, 16, 17, 18, 19 · Koh Tao reefs and offshore pinnacles

[The Koh Tao reef fish checklist](https://www.researchgate.net/publication/281309349_An_update_to_the_list_of_coral_reef_fishes_from_Koh_Tao_Gulf_of_Thailand) records the Bengal sergeant, lemon and neon damsels, reticulate dascyllus, regal demoiselle, black and scarface damsels, pastel-green wrasse and ocellate butterflyfish. Juveniles appear on selected inshore reefs. The assignments at the wreck, Chumphon Pinnacle, Southwest Pinnacle and Sail Rock infer local habitat from these regional records. A checklist entry alone cannot establish a particular colour phase.

## 30, 31, 40, 43, 44 · Samae San

[Meenapha and Mantrachitra, table 2, printed page 34](https://ph02.tci-thaijo.org/index.php/stej/article/download/250138/169664/1014924#page=10) compare fish domes and Hat Tien reef. The table includes Bengal sergeants, regal demoiselles, neon damsels, pastel-green wrasse and ocellate butterflyfish. The simulation places fewer kinds from this group on the wrecks. Neither Hardeep nor the patrol boats were survey stations.

## 10, 34, 35 · Koh Chang

[The Trat reef survey, figure 9](https://ph02.tci-thaijo.org/index.php/RIST/article/download/260618/172696/993095#page=11) includes Hin Luk Bath among seven stations. Its regional fish list includes reticulate dascyllus, Bengal sergeants, lemon damsels and neon damsels. The heatmap shows variation across sites. The wreck groups use the provincial evidence as a habitat analogy.

## 32, 33 · Rayong

[The Map Ta Phut reef fish survey, page 7](https://thaiscience.info/Journals/Article/SONG/10987098.pdf#page=7) records Bengal sergeants and lemon damsels. Their placement at Hin Phloeng and Koh Talu extends those provincial observations to different reef sites.

## 36, 37, 41, 42 · Chumphon islands

[The Mu Ko Chumphon and Mu Ko Ang Thong comparison](https://www.researchgate.net/publication/338006140_REEF_FISH_COMMUNITY_COMPOSITION_IN_MU_KO_CHUMPHON_AND_MU_KO_ANG_THONG_NATIONAL_PARKS_WESTERN_GULF_OF_THAILAND) includes Bengal sergeants, reticulate dascyllus and regal demoiselles. The report uses the spelling *Neopomacentrus cyanomus*. The [Australian Museum](https://australian.museum/learn/animals/fishes/regal-demoiselle-neopomacentrus-cyanomos/) uses *N. cyanomos*. These records support a western Gulf habitat inference. The Ran Ped and Ran Gai groups have no site-specific survey count.

## 38, 39 · Losin

[The 2020 Losin marine survey](https://anyflip.com/wrgwc/cfvs/basic) highlights reticulate dascyllus and lists lemon damsels, scarface damsels and regal demoiselles in Appendix A. The scenes show separate interpretations of the same island. The juvenile phase, group sizes, depths and exact colony locations are illustrative.

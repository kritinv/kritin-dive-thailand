# Ran Ped and Ran Gai

These are two separate limestone island scenes in the Chumphon group. The sites use metres in a local game grid. Guide descriptions supply the main features. The island outlines, slope bearings, passage dimensions, animal counts and boat drops are reconstructions. No reviewed source establishes a precise mooring location, so the game uses open-water entries. Neither map is suitable for dive planning.

## 41, 42 · Island size

The [Gulf of Thailand Environmental Sensitivity Index, Chumphon sheet 80](https://iesg.or.th/wp-content/uploads/2020/04/detail_pro_13-09-2019_030921.pdf#page=179) lists separate land areas for Ko Ran Pet and Ko Ran Kai and describes exposed rocky shores and cliffs. The [site models](../src/sites/chumphon.js) extend Ran Ped north of the terraces and Ran Gai west of the cave. Both keep the original dive entry. Increasing the playable radius puts the fictional return pier farther north.

| Island | Published land area | Approximate dry terrain at the game waterline |
| --- | ---: | ---: |
| Ran Ped | 24,000 m² | 23,511 m² |
| Ran Gai | 16,000 m² | 16,154 m² |

The [footprint test](../tests/ran-gai.test.js) counts terrain samples above zero at 0.5 m intervals. A separate check verifies that the visible sea cliffs cover the dry terrain. The [coast renderer](../src/environment/coast.js) adds height and offsets individual cliff vertices seaward. The numbers describe the underlying terrain. Matching area alone cannot verify shoreline shape, orientation, heights, tide or underwater geometry.

On 22 May 2025, [DMCR divers](https://newweb.dmcr.go.th/detailAll/77522/nws/258) cleared a net covering coral north of Ran Gai and a second net southeast of Ran Ped. The second net extended to a reported depth of 28 m. The report gives no coordinates or depth limit for the living reef. In the game the southeast apron slopes to about 28.5 m. Its gradient and boundaries are estimated. Both nets were removed.

## 41 · Ran Ped

[Sea-Ex’s Chumphon guide](https://www.sea-ex.com/thailand/diving/dive-locations-chumphon.htm) describes a limestone pinnacle with substantial hard coral. It gives 5–20 m for diving and 3–10 m for visibility. [FreedomDIVE’s Thai guide](https://www.freedomdive.com/th/dive_location/ranped-rankai) describes rock platforms, walls, sea fans, sponges, whips, anemones and cavities across the two islands. The [public trip description](https://www.youtube.com/watch?v=iFme5958gME) specifically associates Ran Ped with a rock wall and fans.

[FreedomDIVE](https://www.freedomdive.com/en/dive_location/ranped-rankai) and [the two-island snorkeling itinerary](https://chillpainai.com/en/products/4382) describe extensive anemone fields. The [Ran Ped gallery](https://thai-scuba.com/wp/project/ko-ran-ped-gallery/) narrows this down to the west side, describes a V-shaped channel under a rock span, and places black corals and fusiliers to the south around 15 m. The [two-island trip account](https://www.thongteaw.com/Travel_tour_content_Chumphon/Koh_RanPed_RanKai_Islands_Tour.html) provides another view of the shallow habitat.

The game gives Ran Ped stepped hard coral terraces on the southern approach, sand gaps between the low ridges and a recessed ledge on the east side of the island. Press 6 for the shallow western garden, 7 for the passage, 8 for the eastern fan wall and 9 for the southern black corals. The arch orientation, channel depth and colony spacing are estimates. The visibility preset is 9 m. [FishBase](https://www.fishbase.se/country/CountrySpeciesSummary.php?c_code=764&id=927) supports yellowback fusiliers in the Gulf. The local record identifies fusiliers only to group level. The modeled species, school size and path are illustrative.

[MCOT footage covering both islands](https://www.youtube.com/watch?v=8_O-SIGtPVE) is a lead for reviewing reef colour, fish schools and whale shark encounters. The indexed description covers both islands. This lead still needs review. The [separate film sampled for both islands](references-additions.md) lacks island-level locations for its shots.

## 42 · Ran Gai

[Thai Scuba’s Ko Ran Kai gallery](https://thai-scuba.com/wp/project/ko-ran-kai-gallery/) describes a heart-shaped opening seen from inside a cave, with an entrance around 20 m and several exits around 10 m. The gallery also shows steep rock faces with patches of red growth and clusters of yellow cups. [FreedomDIVE’s Thai guide](https://www.freedomdive.com/th/dive_location/ranped-rankai) identifies the heart as underwater and describes limestone, orange cup corals, sea fans and anemone fields across the two islands. The [Thai government’s account](https://www.thailand.go.th/visit-thailand-detail/001_02_324) also calls the landmark the Heart of the Sea.

An earlier version placed the heart in a split pinnacle across a channel. [Asia Dive Site](https://www.asiadivesite.com/thailand-dive-sites/chumphon/ran-gai-ran-bped.php) describes a sunlit chamber in an offshore pinnacle, but leaves its relationship to the heart unresolved. The [Thai video description](https://www.youtube.com/watch?v=iFme5958gME) assigns the heart to Ran Gai. The [three sampled views](references-additions.md) show anemones, a wall opening and a ledge. The opening in that footage remains unidentified.

The [current model](../src/sites/ran-gai.js) joins the cave to the submerged flank of the island. The [chart](../src/sites/chumphon.js) starts at the 19.8 m cave mouth and rises through a chamber to a window at 10.2 m. Several side passages and small light shafts pierce the limestone. The island connection, bearings, number and spacing of openings, and individual colonies are estimates. The sources establish neither a surveyed cave plan nor a verified route.

In the game, **6** looks up at the heart from 17.4 m. The [other views](../src/sites/views.js) show the cup coral wall (**7**, use **L** for the lamp), the lower cave mouth (**8**) and Light Cave (**9**). [Sea-Ex](https://www.sea-ex.com/thailand/diving/dive-locations-chumphon.htm) gives 3–10 m visibility, while FreedomDIVE gives 5–15 m for the pair. The game starts at 10 m visibility and extends to a simulated depth of 24 m.

[Blue Royal’s 12.30 stop](https://chillpainai.com/products/4382) places the school inside ถ้ำแสง (Light Cave). The same itinerary lists ถ้ำหัวใจสีฟ้า (Blue Heart Cave) separately. [The operator’s account](https://www.lemon8-app.com/%40blueroyal.chumphon/7593919064574050834?region=th) describes the moving school. Both refer to one operator. The model gives the school its own sunlit vault. It assumes a connecting passage east of the heart. Neither record establishes the separation, orientation or a continuous swim-through. The 320 yellowstripe scad represent an unidentified school. [FreedomDIVE](https://www.freedomdive.com/th/dive_location/ranped-rankai) reports this fish for the paired islands.

The indexed Ran Gai section of [Phuengluang’s itinerary](https://phuengluangchumphon.com/ontour/) also distinguishes the two views. It describes a shallower heart photo opportunity around 8–10 m, lionfish, staghorn, pink anemonefish and ปลาผีเสื้อชุมพร near Light Cave. [Sonsrin and Pinthong (2018), p. 26](https://science.srru.ac.th/kochasarn-files/files/WJr1tnCaOCAkJsBZKLVAOrFehRFuAGadEosMXZsF80OfN3bXqckgAaUWteJj.pdf#page=1) identify that Thai butterflyfish name as *Chaetodon wiebeli*. The [Royal Gazette fish list, item 210](https://ratchakitcha.soc.go.th/documents/17171908.pdf#page=17) links the anemonefish name to *Amphiprion perideraion*. The game puts two butterflyfish on the lower wall and one red lionfish under the opposite ledge. The source establishes the lionfish group only. Counts, positions and swimming tracks are estimates.

The wildlife assessment now has multiple local matches for a particular habitat. A four reflects the school in Light Cave, the reported resident groups and the anemone habitat. The species of the schooling fish and the exact lionfish remain open questions.

The paired-site account lists snappers, fusiliers, boxfish and scorpionfish. Species and numbers on one particular dive remain uncertain. A regional report cannot establish which individual fish will be seen in either scene.

## 41, 42 · Coral stands around the Ran islands

[Chankong and Utthayanmani, Pathew reef survey, pp. 4–5](https://repository.seafdec.or.th/bitstream/handle/20.500.12067/917/ChankongA2007.pdf?isAllowed=y&sequence=1#page=5) studied the district from 2002 to 2004. Table 1 identifies the two islands separately. Their shared account records 50–60% live cover and 5–20% dead cover, with *Porites lutea*, *Pocillopora damicornis* and *Acropora* dominant. Those percentages describe the historical survey. Each game reef uses irregular areas of golden massive coral and compact pinkish branches between anemone beds. Cream *A. muricata* represents the genus in the game. The survey does not identify that species here.

[Thai Scuba](https://thai-scuba.com/wp/project/ko-ran-kai-gallery/) describes boulders, canyons and hard coral outside the chamber. A broken outer ridge now frames a canyon east of the anemone garden.

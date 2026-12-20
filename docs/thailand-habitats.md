# Thailand fish index

[Fishipedia](https://www.fishi-pedia.com/fishes/countries/thailande?pg=5) supplies the browse list in
[`thailand.json`](../src/marine/thailand.json). The 439 rows include two
pages for _Stegastes lacrymatus_. The index keeps both links under one name.
Salinity labels describe global habitat across life stages. Only the game
roster associates a species with a simulated dive site.

## Habitat review

The primary reference is Froese, R. and D. Pauly, editors (2026),
[FishBase, 06/2026](https://www.fishbase.org/), used under
[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). We
grouped its [SPECIES environment flags](https://www.fishbase.org/manual/fishbasethe_species_table.htm)
into three display labels and kept unresolved identifications separate.
The [offline lookup](../src/marine/thailand-habitats.js) lists the reviewed
species within each genus. No label propagates to unreviewed relatives.

| Label        | Distinct names | Interpretation                                                 |
| ------------ | -------------: | -------------------------------------------------------------- |
| Marine       |            262 | Seawater only in the reviewed sources                          |
| Mixed waters |            103 | Brackish water or more than one salinity during the life cycle |
| Freshwater   |             72 | Freshwater only in the reviewed sources                        |
| Uncertain    |              1 | _Rasbora cf. paucisqualis_ has a tentative identification      |

Mixed waters includes fish that use estuaries as juveniles as well as
brackish-water specialists. The label alone gives no indication of how
frequently a diver might see the species. A name outside the reviewed list
also returns Uncertain.

We compared all 439 rows against the
[SPECIES table](https://data.source.coop/cboettig/fishbase/fb/v26.06/parquet/species.parquet)
by genus and epithet. Of these, 436 matched directly.

- _Inlecypris maetaengensis_ matched _Devario maetaengensis_ via
  [SYNONYMS](https://data.source.coop/cboettig/fishbase/fb/v26.06/parquet/synonyms.parquet).
- _Filistriatus plebeius_ uses the updated name and habitat in
  [Eschmeyer's Catalog of Fishes](https://researcharchive.calacademy.org/research/ichthyology/catalog/fishcatget.asp?spid=34160).
  The corresponding FishBase record uses _Polydactylus plebeius_.
- We left the tentative _Rasbora_ entry unresolved.

For the reef manta _Mobula alfredi_, [FishBase](https://www.fishbase.se/FieldGuide/FieldGuideSummary.php?c_code=608&genusname=Mobula&print=1&speciesname=alfredi)
lists fresh and marine waters. We used the marine classification from
[WoRMS](https://www.marinespecies.org/aphia.php?id=712974&p=taxdetails).

## Names and range checks

[`canonical()`](../src/marine/fish-names.js) reconciles the game roster and
the two archival indexes. We checked names against FishBase SPECIES and
SYNONYMS, excluded misapplied and ambiguous synonyms, and reviewed spelling
differences against the genus, epithet and common name. These corrections
are specific to the supplied lists. In particular, Thai Scuba's lined
butterflyfish maps to _Chaetodon lineolatus_. Its [small-spotted leatherjacket](https://thai-scuba.com/wp/project/filefishes/)
maps to [_Pseudomonacanthus macrurus_](https://www.fao.org/4/y0870e/y0870e59.pdf).
The source JSON preserves the original spellings. Unknown names pass through
unchanged.

The [COUNTRY table](https://data.source.coop/cboettig/fishbase/fb/v26.06/parquet/country.parquet),
joined by SpecCode with Thailand country code 764, has incomplete coverage.
An absent row does not establish absence in the country. Examples to review
before treating an index entry as a Thai wildlife record include the following.

- [_Triakis semifasciata_](https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/leopard-shark)
  is an eastern Pacific shark. Keep it separate from _Stegostoma tigrinum_,
  also called a leopard shark in dive guides.
- [_Hypanus americanus_](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/southern-stingray/)
  is a western Atlantic ray. [_Myliobatis aquila_](https://www.fishbase.se/FieldGuide/FieldGuideSummary.php?c_code=710&genusname=Myliobatis&speciesname=aquila)
  has an eastern Atlantic, Mediterranean and southern African range.
- _Aetobatus narinari_ and _A. ocellatus_ remain separate after the
  [spotted eagle ray species complex was revised](https://portals.iucn.org/library/efiles/documents/2012-046.pdf#page=131).
  _A. ocellatus_ is the Indo-West Pacific species.
- [_Amphiprion tricinctus_](https://fishbase.se/Fieldguide/FieldGuideSummary.php?c_code=540&genusname=Amphiprion&speciesname=tricinctus)
  is listed for the Marshall Islands, [_Devario pathirana_](https://fishbase.se/FieldGuide/FieldGuideSummary.php?GenusName=Devario&SpeciesName=pathirana&print=&sps=)
  for Sri Lanka and [_Toxotes blythii_](https://www.fishbase.se/country/CountrySummary.php?ctry=Myanmar&id=19961&vc_code=104)
  for Myanmar.
- FishBase marks Thailand records of _Amphiprion percula_ and
  _Acanthurus polyzona_ as questionable, and _Carassius carassius_ as
  unestablished. Introduced populations and captive records require their
  own checks before seeding an encounter.

Run `node --test tests/thailand-habitats.test.js` after changing either list.


## Archive coverage

The [Thai Scuba Marine Life Archive](https://thai-scuba.com/wp/project/marine-life-archive/) includes 32 galleries. The [gallery index](../src/marine/thai-scuba.json) records 689 named identifications from the captions and titles after removing repeated photos, juvenile and colour variants, tentative IDs and unidentified subjects. Its gallery field follows the photographer’s organization, which sometimes groups different families and even unrelated animals. After spelling and synonym review, the log groups those records under 687 names. This count describes source coverage. It is not a survey of Thailand.

The [downloadable register](field-log.csv) lists the original records that contributed to each log entry. Missing site IDs mean reference only. A missing image filename means the game lacks a cleared local picture. Photos can be from outside Thailand. View the original record and author in the [photo credits](photographs.csv). The credited Commons, iNaturalist and GBIF images retain their licenses. Fishipedia and Thai Scuba provide identification references and links. Their gallery photographs and descriptions are not bundled.

The three corrected profiles follow FishBase for [Amblyeleotris triguttata](https://fishbase.se/FieldGuide/FieldGuideSummary.php?GenusName=Amblyeleotris&SpeciesName=triguttata&print=&sps=), [Naso caeruleacauda](https://fishbase.se/FieldGuide/FieldGuideSummary.php?GenusName=Naso&SpeciesName=caeruleacauda&print=&sps=) and [Valenciennea muralis](https://www.fishbase.se/FieldGuide/FieldGuideSummary.php?c_code=548&genusname=Valenciennea&speciesname=muralis).

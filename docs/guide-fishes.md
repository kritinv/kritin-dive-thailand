# From the field guide to the water

The [guide profiles](../src/marine/fish/guide/) add 87 fish identified in
[Fishipedia's Thailand list](https://www.fishi-pedia.com/fishes/countries/thailande?pg=5)
or [Thai Scuba's Marine Life Archive](https://thai-scuba.com/wp/project/marine-life-archive/).
Forty-five belong to the first list and 61 to the second. Nineteen appear in both.
An entry in either directory is a starting point for investigation.
Neither source establishes that a particular fish can be found on a specific dive.

## Evidence and selection

Resolve [synonyms](../src/marine/fish-names.js) first. Check that the species
uses seawater and is supported in Thailand by one of the following routes.

- **FishBase TH** uses a Thai country record with native status, current presence
  and a saltwater flag. Thailand is country 764.
- **Andaman** gives the PDF page of the species' coral reef record in
  [Satapoomin 2011](https://www.dmcr.go.th/dmcr/fckupload/upload/44/image/FullpaperPMBC/2011%20Vol.70%20Stapoomin%2029%2077.pdf).
  This also covers some species with missing or incomplete national flags.
- **Gulf checklist** references the [Gulf of Thailand survey](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/app/uploads/2017/06/48rbz031-053.pdf).
  Use positive identifications in the survey, excluding uncertain records.

We used [FishBase 06/2026](https://www.fishbase.org/), Froese and Pauly,
editors, under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).
The [species](https://data.source.coop/cboettig/fishbase/fb/v26.06/parquet/species.parquet)
and [country](https://data.source.coop/cboettig/fishbase/fb/v26.06/parquet/country.parquet)
tables join by SpecCode. Each profile retains that ID as fishBase and records
the reported maximum in centimetres with its measurement type. The cards
expand TL, SL, FL and WD into total length, standard length, fork length and
disc width. A maximum describes a species across its range. It does not
predict the size of a local individual. The game uses approximate visual
sizes, including disc width for rays and upright height for the seahorse.

## Placement and animation

Each species file defines an illustrative colour phase, field marks, shape,
size, group size, allowed map IDs and a simulated depth interval within the
available published limits. Candidate sites follow habitat and regional
evidence where available. National records alone cannot pinpoint individual
reefs. Fish that require habitats absent from these maps, questionable
identifications and names without sufficient support stay in the reference
log. Some marine profiles still need research or specialized models.

The [profile builder](../src/marine/fish/guide/profile.js) combines these
records with family shapes and [additional silhouettes](../src/marine/fish/guide/anatomy.js).
Benthic fish follow the substrate, sharks use a jointed spine and rays flex
their wings. The simulation tests lanes against terrain. Only placements
that succeeded appear in the [inventory](wildlife.md#profile-register).
Showcase includes every placed group. Seasonal mode rolls once per encounter
using lower weights for elusive fish and offshore visitors than for common
schools. The weights and apparent abundance are gameplay choices. Local
sighting labels remain independent.

For an addition, create a species module, import it in the guide index,
and run `npm run inventory`, `node scripts/field-log.js`, `npm run sources`
and `npm run verify`. The inventory rejects any profile without a placement.

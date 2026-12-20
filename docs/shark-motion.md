# Shark swimming

A [Ningaloo Reef tracking study](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2015.00064/full) followed two whale sharks, 4 m and 7 m long, off Western Australia. Away from the surface their mean active swimming speeds ranged from 0.58 to 0.81 m/s. Median stroke frequencies ranged from 0.35 to 0.65 Hz. The sharks sometimes glided on descents. This small sample provides a reference for movement. It cannot establish swimming speeds or encounter rates at Thai dive sites.

The [whale shark profile](../src/marine/fish/species/whale-shark.js) starts at 0.41 Hz for a 5.3 m shark. The [movement code](../src/marine/fish/marine.js) sets a cruising speed near 0.77 m/s. Larger animals beat their tails more slowly. Turns and climbs increase effort, while descents can reduce the stroke to a small trailing movement. The speed, size scaling, timing and extent of each glide are animation choices.

The [spine model](../src/marine/fish/shark-swim.js) uses 40 fixed-length segments. A wave travels down the body and grows toward the tail. The tail blade changes angle after the narrow tail base bends. The pectoral fins tilt independently in a turn, the gill area expands slightly, and each remora follows the bend at its position on the host. The [leopard shark](../src/marine/fish/species/leopard-shark.js) uses the same mechanism with its own proportions and timing.

The [review of fish propulsion](https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/undulatory-and-oscillatory-swimming/74B7173131202AE623DFD70215487D30) gives background on how body waves and fin motion propel fish. The game animates the body along a programmed path. It does not solve for water pressure or thrust. [Seasonal encounters](encounters.md) govern sightings separately.

## Whale shark shape and markings

The [Australian Museum](https://australian.museum/learn/animals/fishes/whale-shark-rhincodon-typus/) and [Florida Museum](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/whale-shark/) informed the broad head, forward-facing mouth, five gill openings on each side and swept dorsal fin. The [Texas A&M identification guide](https://txmarspecies.tamug.edu/fishdetails.cfm?scinameID=Rhincodon+typus) describes the three ridges along each flank. The lowest widens into a keel near the tail. The [mesh](../src/marine/fish/fish-geometry.js) carries these features so the highlights move as the body bends.

The [skin pattern](../src/marine/fish/species/whale-shark.js) wraps pale spots and crossing bars over the back. Proportions, fold depths and spot placement are artistic estimates. The pattern does not identify a particular shark.

## Whale shark feeding and cruising

[Barry et al., Table 2 and Results](https://link.springer.com/article/10.1007/s00227-026-04900-y) distinguish cruising with the mouth mostly closed from ram filtration with the mouth held open. The [feeding study by Motta et al.](https://pubmed.ncbi.nlm.nih.gov/20817493/) describes the funnel formed by the lips and lateral walls. The game mesh turns back inside the mouth and narrows toward the throat. The jaw drops and draws back, the throat expands and the gill region widens as one continuous motion.

The outer lip spans about 18% of body length. [Measurements of one juvenile from La Paz, Table 1](https://www.scielo.cl/pdf/lajar/v47n3/0718-560X-lajar-47-03-0575.pdf#page=2) provide a scale reference. The internal opening is about 12% across and 6% high at full extension. [Ferry et al., p. 9](https://jan.ucc.nau.edu/acg/publications/Ferry_et_al_2015.pdf#page=9) give a 5–7% range for gape height during feeding. [Tomita et al., Figures 1 and 5](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0235342) informed the small eyes on the outer corners of the head. [NOAA’s identification photographs](https://www.fisheries.noaa.gov/new-england-mid-atlantic/atlantic-highly-migratory-species/shark-identification-cooperative-shark-0) informed the transition from spots on the head to rows and bars on the body.

Each shark has its own phase, including both animals in a paired Losin sighting. The durations, jaw travel, skin relief and frequency of feeding are animation choices. They do not measure local prey availability, feeding rates or the likelihood of seeing two sharks. These references inform the animal model across sites and leave map scores unchanged.

## Whale shark companions

[NOAA’s species review](https://repository.library.noaa.gov/view/noaa/12536/noaa_12536_DS1.pdf#page=42) describes both remoras and juvenile golden trevallies alongside whale sharks. A [Mid-Atlantic field study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5082610/) recorded up to 23 attached remoras on one shark across several remora species. This observation cannot establish a typical count in Thailand.

The [common remora model](../src/marine/fish/species/remora.js) follows the [Taiwan Fish Database description](https://fishdb.sinica.edu.tw/eng/species.php?gen=Remora&spe=remora). Its adhesive disc has 18 transverse ridges, within the reported range of 16–20. Three fish place the disc against the moving flanks and underside. Other remoras follow in the water. The [juvenile golden trevallies](../src/marine/fish/checklist/gnathanodon-speciosus.js) make short, staggered advances near the head.

The [escort model](../src/marine/fish/shark-escorts.js) gives each whale shark five to eight of each fish at full density, with larger hosts carrying the larger groups. Both groups share the shark’s encounter and disappear with it. The count, size relationship and precise mix are visual choices for the game. Individual Thai encounters may include neither group.

## Reef shark profiles

[Grey reef shark](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/grey-reef-shark/), [whitetip reef shark](https://australian.museum/learn/animals/fishes/whitetip-reef-shark-triaenodon-obesus-ruppell-1837/) and [bull shark](https://australian.museum/learn/animals/fishes/bull-shark-carcharhinus-leucas-valenciennes-1839/) inform the [three body profiles](../src/marine/fish/guide/reef-sharks.js). Look for the grey reef shark’s dark tail margin, the whitetip’s light fin tips and narrow torso, and the bull shark’s thick shoulder and broad snout. Each uses paired fins, five visible gill slits on each flank and a longer upper tail lobe. Shape stations, flexible fin loads and tailbeat frequencies are visual estimates.

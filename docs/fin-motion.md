# Fin motion

The [species files](../src/marine/fish/species/) give each bony fish a base beat period in seconds and a four-part `gait`. The [vertex shader](../src/marine/fish/locomotion.js) reads that profile once per draw. Each fish has its own phase and size-adjusted beat rate. Nearby fish also receive a changing acceleration and turn signal. Positive steering bends toward local +Z while the nose points along +X.

| Profile field     | Meaning                                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Movement pattern  | Selects how far the body flexes and which fins drive the stroke.                                                                             |
| Tail excursion    | Reference one-sided displacement as a fraction of total fish length.                                                                         |
| Glide attenuation | Fraction of the cruising stroke suppressed during the quietest part of a cycle.                                                              |
| Fin span          | Distance from the midline to the pectoral tip, in fish lengths. Batfish use dorsal height instead, since their long vertical fins vary more. |

The model keeps the phase advancing while the tail relaxes. A startle restores a stronger beat, and a turn changes left and right pectoral strokes separately. The fish keeps its markings while its surface normals follow the bend. Distance reduces mesh detail and how often the simulation updates the steering signal.

## Evidence and limits

- [Comparative fish kinematics](https://pmc.ncbi.nlm.nih.gov/articles/PMC8670443/) and [Southern Methodist University’s swimming overview](https://s2.smu.edu/propulsion/Pages/undulatory.htm) inform the growing wave toward the tail. The tuna shoulder moves little, trevally keep their long pectoral sweep, and barracuda spend longer gliding. [Intermittent swimming experiments](https://www.nature.com/articles/s42003-020-01521-z) motivate the alternation between work and rest.
- [Wrasse locomotion](https://fishlab.faculty.ucdavis.edu/wp-content/uploads/sites/397/2017/07/Wainwright-et-al-2002.pdf) informs the stronger pectoral strokes of wrasses and parrotfishes. [Sunfish turn experiments](https://pubmed.ncbi.nlm.nih.gov/11171296/) illustrate the use of asymmetric pectoral strokes. The model extends that principle to steering in other groups.
- [Triggerfish swimming trials](https://pubmed.ncbi.nlm.nih.gov/30962280/) support rippling the soft dorsal and anal fins at cruise and engaging the tail more during acceleration. The first dorsal spine stays upright. [Boxfish research](https://pmc.ncbi.nlm.nih.gov/articles/PMC4305415/) supports keeping the shell rigid and moving the paired fins, rear median fins and tail.

Fin spans come from the meshes. Periods, stroke amplitudes, pauses, turn responses, gill movement and the trailing waves on batfish and bannerfish are animation estimates. The studies support broad mechanisms and do not establish measured swimming cycles for each animal at a Thai dive site.

## Yellowback fusilier

The [museum reference for Caesio xanthonota](https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/caesionidae/04.html) informed the blue flanks, yellow back and forked tail in the [game profile](../src/marine/fish/species/yellowback-fusilier.js). The school animates each fish from its recent trajectory, including avoidance and changes in swimming effort. The reference illustrates appearance only.

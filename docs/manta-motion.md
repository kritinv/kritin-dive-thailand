# Oceanic manta swimming

[Fish et al. (2016), figures 6–8 and 17](https://www.mdpi.com/2226-4310/3/3/20) show how the pectoral fins move during swimming. A stroke starts near the leading edge at the body. The tips lag behind, rise higher than they descend and twist through the reversal. Slower strokes can include a glide at the top. The reconstructed sequence also shows a quicker downstroke and some forward sweep just after the upper reversal.

The [manta shader](../src/marine/fish/species/oceanic-manta-ray.js) bends the two fins along curved arcs. This shortens their projected span as the tips rise. It rotates each cross section around the swept centre of the fin and adjusts the surface normals so the highlights follow the changing shape. Body pitch and lift carry the eyes, mouth and tail together.

The timing, amount of bend, passive tail movement and glides are animation choices shared by every manta in the game. The study informs the movement only. Site encounters are [modelled separately](encounters.md).

# Research and asset credits

## Maps, textures and fonts

- The coastlines in [shoreline.txt](../assets/maps/shoreline.txt) and [baja-shoreline.txt](../assets/maps/baja-shoreline.txt) come from the public-domain [Natural Earth 1:10m land polygons](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/). Regional markers are representative. Relief and offshore shading are illustrative.
- [Rock 04](https://polyhaven.com/a/rock_04) and [Coast Sand 03](https://polyhaven.com/a/coast_sand_03) from Poly Haven supply the terrain images under [CC0](https://polyhaven.com/license).
- [Coralline cover](../assets/textures/coralline.jpg) is an original generated texture made with OpenAI image generation. The renderer projects it across the limestone and reef surfaces. Gallery photographs were visual references only.
- The renderer uses [Three.js](https://threejs.org/) under MIT. [Manrope](https://fontsource.org/fonts/manrope), [Barlow](https://fontsource.org/fonts/barlow) and [Barlow Condensed](https://fontsource.org/fonts/barlow-condensed) are distributed by Fontsource under the SIL Open Font License. The offline build includes the package license texts.
- Previews are game renders. Fish, reef colonies, divers, boats, wrecks and island scenery are procedural models. Breathing sounds are synthesized. Public film and photographic references remain with their creators. The source package includes observations and links.
- Fish log portraits are separate from the rendered previews. The [photograph register](photographs.csv) credits each contributor and links to the source and license for each local JPEG. The [checklist](field-log.csv) associates records with portraits and game sites. Photos may be resized or recompressed for the game.

## Interpreting the references

The [Thailand ecosystem assessment](https://www.besnet.world/wp-content/uploads/2026/11/Final-EN-Report_oct2026_compressed.pdf#page=40) provides national context. A large instance count can reflect a school of one fish type. A colony mesh can represent a growth form shared by many coral species. The [inventory](wildlife.md) separates these quantities and identifies non-coral organisms in the reef layer.

[REEF’s regional identification material](https://www.reef.org/sites/default/files/2018CIPthailand.pdf), the [Koh Tao marine-life guide](https://www.blackturtledive.com/koh-tao-marine-life/) and the [Samaesarn artificial reef survey](https://ph02.tci-thaijo.org/index.php/stej/article/view/250138) inform the fish selection. [Research on intermittent swimming](https://pmc.ncbi.nlm.nih.gov/articles/PMC7661294/) provides a qualitative reference for reactions to neighbouring fish. The study concerns a freshwater species. Game speeds, turning and response parameters are illustrative.

[Chumphon Pinnacle](https://www.saireecottagediving.com/chumphon-pinnacle-thailand/) and the [reference short](https://www.youtube.com/shorts/b4AheH2ykeo) informed the mooring-side schools. [Thai Scuba’s HTMS Chang gallery](https://thai-scuba.com/wp/project/chang-3d-gallery/) and [the Hardeep survey account](https://thai-scuba.com/wp/project/suddhadib-resurrection/) informed the wreck reconstructions. [Losin field measurements](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00130/full) informed the branching coral patches. None of those references supplies a spatial census for the simulated dive day.

## Distribution notices

The package includes the license texts for [Three.js](licenses/three.txt), [Manrope](licenses/manrope.txt), [Barlow](licenses/barlow.txt) and [Barlow Condensed](licenses/barlow-condensed.txt). The single-file build embeds the notices as well.

### Seabed detail maps

The 64 images in [assets/textures](../assets/textures/) include four shared base maps, 28 original 1024 × 1024 detail tiles and 32 original 512 × 512 close-up tiles. Red describes surface relief, green encodes cavities and blue adds grain. The [renderer](../src/environment/surfaces.js) loads a distinct pair of detail tiles for each of the 48 sites. The finer layer spans roughly 24 cm, fades out by 2.85 m from the camera and appears only underwater. These procedural patterns interpret the [site references](sites/README.md). They do not establish the exact texture of any rock or the density of an organism.

Losin Northwest pairs table rims with fluted cups, while Losin South pairs broken branches with exposed cores. Koh Bon has folded sheets with finer parallel lines, Chumphon has jointed slabs with quartz laths and Sail Rock has long flutes with fine channels. At Hardeep, shell impressions and curved fragments break up the sand. Baja’s three settings use porous tuff, angular basalt shards and stepped canyon beds.

The [authoring script](../scripts/bake-habitats.js) uses Sharp 0.35 to write JPEGs. Run it without arguments for all 60 procedural tiles, with `--micro` for the 32 close-up tiles or with individual tile names without extensions. Both game builds use the checked-in files.

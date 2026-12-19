# Research and asset credits

## Maps, textures and fonts

- The coastlines in [shoreline.txt](../assets/maps/shoreline.txt) and [baja-shoreline.txt](../assets/maps/baja-shoreline.txt) come from the public-domain [Natural Earth 1:10m land polygons](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/). Regional markers are representative. Relief and offshore shading are illustrative.
- [Rock 04](https://polyhaven.com/a/rock_04) and [Coast Sand 03](https://polyhaven.com/a/coast_sand_03) from Poly Haven supply the terrain images under [CC0](https://polyhaven.com/license).
- [Coralline cover](../assets/textures/coralline.jpg) is an original generated texture made with OpenAI image generation. The renderer projects it across the limestone and reef surfaces. Gallery photographs were visual references only.
- The renderer uses [Three.js](https://threejs.org/) under MIT. [Manrope](https://fontsource.org/fonts/manrope), [Barlow](https://fontsource.org/fonts/barlow) and [Barlow Condensed](https://fontsource.org/fonts/barlow-condensed) are distributed by Fontsource under the SIL Open Font License. The offline build includes the package license texts.
- Previews are game renders. Fish, reef colonies, divers, boats, wrecks and island scenery are procedural models. Breathing sounds are synthesized. Public film and photographic references remain with their creators. The source package includes observations and links.

## Interpreting the references

The [Thailand ecosystem assessment](https://www.besnet.world/wp-content/uploads/2026/11/Final-EN-Report_oct2026_compressed.pdf#page=40) provides national context. A large instance count can reflect a school of one fish type. A colony mesh can represent a growth form shared by many coral species. The [inventory](wildlife.md) separates these quantities and identifies non-coral organisms in the reef layer.

[REEF’s regional identification material](https://www.reef.org/sites/default/files/2018CIPthailand.pdf), the [Koh Tao marine-life guide](https://www.blackturtledive.com/koh-tao-marine-life/) and the [Samaesarn artificial reef survey](https://ph02.tci-thaijo.org/index.php/stej/article/view/250138) inform the fish selection. [Research on intermittent swimming](https://pmc.ncbi.nlm.nih.gov/articles/PMC7661294/) provides a qualitative reference for reactions to neighbouring fish. The study concerns a freshwater species. Game speeds, turning and response parameters are illustrative.

[Chumphon Pinnacle](https://www.saireecottagediving.com/chumphon-pinnacle-thailand/) and the [reference short](https://www.youtube.com/shorts/b4AheH2ykeo) informed the mooring-side schools. [Thai Scuba’s HTMS Chang gallery](https://thai-scuba.com/wp/project/chang-3d-gallery/) and [the Hardeep survey account](https://thai-scuba.com/wp/project/suddhadib-resurrection/) informed the wreck reconstructions. [Losin field measurements](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00130/full) informed the branching coral patches. None of those references supplies a spatial census for the simulated dive day.

## Distribution notices

The package includes the license texts for [Three.js](licenses/three.txt), [Manrope](licenses/manrope.txt), [Barlow](licenses/barlow.txt) and [Barlow Condensed](licenses/barlow-condensed.txt). The single-file build embeds the notices as well.

### Seabed detail maps

Of the 32 images in [assets/textures](../assets/textures/), four are shared base maps and 28 are original 1024 × 1024 procedural detail tiles. Red describes surface relief, green encodes cavities and blue adds grain. The [renderer](../src/environment/surfaces.js) selects one detail tile per site and reuses it for similar habitats. These patterns interpret the [site references](sites/README.md). They do not establish the exact texture of any rock or the density of an organism.

The two Losin maps distinguish table rims from broken branches. Koh Bon has folded sheets, Chumphon has jointed slabs and Sail Rock has long flutes. At Hardeep, shell impressions modulate the sand up close. Baja’s three settings use layered tuff, angular blocks and canyon beds. The [authoring script](../scripts/bake-habitats.js) uses Sharp 0.35 to write JPEGs. Run it without arguments for all 28 tiles or pass tile names without extensions. Both game builds use the checked-in files.

import { guideFishes } from "../marine/fish/guide/index.js";
// A guide to biology, independent of sighting probabilities or simulated counts.
// Keep each observation next to its source so reading the card works offline.
const noaa = "https://www.fisheries.noaa.gov/species/";
const ocean = "https://oceanservice.noaa.gov/facts/";
const museum =
  "https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/";
const fieldGuide =
  "https://earthwatch.org/sites/default/files/2023-04/Earthwatch%20volunteer%20fish%20ID%20guide.pdf#page=1";
const notes = [];
function note(pattern, text, url = fieldGuide) {
  notes.push([pattern, Object.freeze({ text, url })]);
}

note(
  /^orange cup coral$/i,
  "Watch the yellow tentacles reach out of the orange cups to catch drifting food. More of them open during a night dive.",
  "https://www.aquariumofpacific.org/onlinelearningcenter/species/sun_coral",
);
note(
  /^black coral$/i,
  "Look for branching colonies along the southern slope of Ran Ped around 15 m, where schools of fusiliers pass.",
  "https://thai-scuba.com/wp/project/ko-ran-ped-gallery/",
);
note(
  /scalloped hammerhead|sphyrna lewini/i,
  "Dawn schools once gathered off Madivaru. The Showcase school recreates those historical reports. Even single scalloped hammerheads are now rare here.",
  "https://sharkrayareas.org/wp-content/uploads/isra-factsheets/07WestIndianOcean/Eastern-Rasdhoo-Atoll-07WestIndianOcean.pdf#page=7",
);
note(
  /grey reef shark|carcharhinus amblyrhynchos/i,
  "Grey reef sharks often gather in daylight, then separate to hunt at night. Look for the black rim along the trailing edge of the tail.",
  museum + "grey-reef-shark/",
);
note(
  /whale shark|rhincodon typus/i,
  "A whale shark filters tiny plankton from the water as it feeds.",
  "https://sanctuaries.noaa.gov/magazine/4/sharks-in-sanctuaries/",
);
note(
  /manta ray|mobula (birostris|alfredi)/i,
  "Mantas filter drifting animals called zooplankton from the water.",
  noaa + "giant-manta-ray",
);
note(
  /humpback whale|megaptera novaeangliae/i,
  "Researchers can identify a humpback by the pattern and outline of its tail flukes.",
  noaa + "humpback-whale",
);
note(
  /bottlenose dolphin|tursiops truncatus/i,
  "Bottlenose dolphins listen for prey and can locate it by the echoes of their clicks.",
  noaa + "common-bottlenose-dolphin",
);
note(
  /california sea lion|zalophus californianus/i,
  "A resting sea lion sometimes floats motionless with its flippers out of the water.",
  noaa + "california-sea-lion",
);
note(
  /hawksbill|eretmochelys imbricata/i,
  "Sponges growing on reefs make up most of a hawksbill’s diet.",
  noaa + "hawksbill-turtle",
);
note(
  /green (sea )?turtle|chelonia mydas/i,
  "Green turtles graze mainly on seagrasses and algae.",
  noaa + "green-turtle",
);
note(
  /leopard shark|zebra shark|stegostoma/i,
  "Young zebra sharks have stripes. The spots that replace them give adults their local name, leopard shark.",
  museum + "zebra-shark/",
);
note(
  /blacktip reef shark|carcharhinus melanopterus/i,
  "Look for the black tip on the first dorsal fin. Grey reef sharks lack this mark.",
  museum + "blacktip-reef-shark/",
);
note(
  /lionfish|devil firefish|pterois/i,
  "A hunting lionfish spreads its broad side fins to corner prey before striking.",
  ocean + "lionfish-facts.html",
);
note(
  /sea star|starfish|linckia|fromia/i,
  "Rows of tiny tube feet under the arms carry a sea star across the reef.",
  ocean + "starfish.html",
);
note(
  /sponge/i,
  "Sponges filter food particles from water flowing through their bodies.",
  ocean + "sponge.html",
);
note(
  /soft coral|leather coral|sea (whip|fan)|gorgonian/i,
  "Look closely at a feeding polyp. In this group of corals, each polyp has eight tentacles.",
  "https://flowergarden.noaa.gov/about/mesophotic.html",
);
note(
  /anemonefish|clownfish|amphiprion|^anemone$/i,
  "A coat of mucus helps clownfish live among the stinging tentacles of their host anemone.",
  "https://www.montereybayaquarium.org/about-us/stories/mucus-slime-snot",
);
note(
  /butterflyfish|bannerfish|coralfish|coradion|chaetodon\b|heniochus|forcipiger|chelmon\b/i,
  "The oval outline is a good first clue to a butterflyfish. Many travel in pairs or small groups.",
);
note(
  /angelfish|apolemichthys|pomacanthus|centropyge|chaetodontoplus|pygoplites/i,
  "Reef angelfish often swim alone. They have a sturdier build than similar-looking butterflyfish.",
);
note(
  /unicornfish|\bnaso\b/i,
  "Unicornfish belong to the surgeonfish family. Only some species grow a horn.",
);
note(
  /surgeonfish|bristletooth|\btang\b|acanthurus|ctenochaetus|zebrasoma/i,
  "Look for the thin oval body and small, pointed mouth of a surgeonfish.",
);
note(
  /moorish idol|zanclus/i,
  "The trailing streamer is part of the dorsal fin. Moorish idols often travel in pairs.",
);
note(
  /damsel|sergeant|plectroglyphidodon|stegastes|amblyglyphidodon|chrysiptera|neoglyphidodon|\bchromis\b|demoiselle|dascyllus|gregory|farmerfish|abudefduf|pomacentrus/i,
  "Many damselfishes form small groups. Chromis and sergeants both belong to this family.",
);
note(
  /rabbitfish|spinefoot|foxface|siganus/i,
  "The small, rabbit-like mouth and large dark eyes help distinguish rabbitfish.",
);
note(
  /snapper|macolor|lutjanus|jobfish|pinjalo|chinamanfish|aphareus|aprion|symphorus/i,
  "Many snappers have a triangular head. Some swim alone while others gather in large schools.",
);
note(
  /grouper|variola|edged lyretail|\bhind\b|coral trout|epinephelus|cephalopholis|plectropomus/i,
  "Look for a heavy body and wide mouth. Groupers often hunt alone.",
);
note(
  /parrotfish|scarus\b|chlorurus/i,
  "A parrotfish can change colour as it matures, making different life stages hard to match.",
);
note(
  /wrasse|hogfish|bodianus|labroides|choerodon|stethojulis|leptojulis|cirrhilabrus|anampses|hologymnosus|cheilinus|gomphosus|epibulus|\bcoris\b|tuskfish|tamarin|halichoeres|thalassoma/i,
  "Hogfish and coris belong to the wrasse family, a diverse group of colourful reef hunters.",
);
note(
  /goatfish|parupeneus|mulloidichthys|upeneus/i,
  "Goatfish search sandy bottoms for small crustaceans and worms.",
);
note(
  /puffer|spotted sharpnose|\btoby\b|arothron|canthigaster/i,
  "Tobies are small puffers. Both have rounded bodies and often swim slowly.",
);
note(
  /fusilier|caesio\b|pterocaesio/i,
  "A slender body and tiny mouth are clues to a fusilier. Look for others swimming alongside it.",
);
note(
  /scad|alepes|atule|silverside|glassfish|schooling fish|herring|sand smelt|atherion|spratelloides|herklotsichthys|atherinomorus|hypoatherina/i,
  "A tightly packed school can make it harder for a predator to pick out a single fish.",
  "https://www.montereybayaquarium.org/animals-the-ocean/ecosystems/open-ocean",
);
note(
  /(branching|plate|table|massive|boulder|staghorn|scroll|finger|lobed|hard) coral|\b(isopora|psammocora|oulophyllia|plesiastrea|diploastrea|leptastrea|cyphastrea|lobophyllia|galaxea|coeloseris|acropora|anacropora|astreopora|coelastrea|dipsastraea|echinophyllia|echinopora|favites|goniastrea|goniopora|hydnophora|leptoria|leptoseris|merulina|montipora|mycedium|oxypora|pachyseris|pavona|platygyra|pocillopora|porites|seriatopora|stylophora|turbinaria)\b/i,
  "Each tiny polyp adds calcium carbonate to the colony’s hard skeleton.",
  "https://oceanservice.noaa.gov/education/tutorial_corals/coral01_intro.html",
);

const aquarium =
  "https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/";
const waikiki =
  "https://www.waikikiaquarium.org/experience/animal-guide/invertebrates/";
const fishes = "https://australian.museum/learn/animals/fishes/";
const andaman = (family) =>
  "https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/" +
  family +
  "/top.html";
const australianFamily = (id) =>
  "https://fishesofaustralia.net.au/home/family/" + id;
const australianSpecies = (id) =>
  "https://fishesofaustralia.net.au/home/species/" + id;
note(
  /soapfish|diploprion|grammistes|grammistops|pogonoperca/i,
  "Some soapfishes release a bitter toxin called grammistin in their skin mucus when threatened.",
  australianSpecies(3865),
);
note(
  /longfin$|plesiops|calloplesiops/i,
  "Longfins have a single continuous fin along the back and typically a rounded tail.",
  andaman("plesiopidae"),
);
note(
  /tilefish|blanquillo|hoplolatilus|malacanthus/i,
  "Sand tilefishes and blanquillos belong to the same family. Look for a long, nearly cylindrical body.",
  andaman("malacanthidae"),
);
note(
  /threadfin bream|nemipterus/i,
  "Look for threadfin bream over sand, rubble or mud near the edge of the reef.",
  australianFamily(18),
);
note(
  /humpnose bigeye bream|monotaxis grandoculis/i,
  "The large black patch behind the base of the side fin may be hidden until the fish turns.",
  australianSpecies(2756),
);
note(
  /king soldier bream|argyrops spinifer/i,
  "Many sea bream have a striking gap between the eye and the small mouth.",
  australianFamily(129),
);
note(
  /vanikoro sweeper|pempheris/i,
  "Sweepers are active at night on rocky and coral reefs.",
  australianFamily(179),
);
note(
  /silver moony|monodactylus/i,
  "The matching outlines of the dorsal and anal fins make a moony look almost symmetrical from the side.",
  australianFamily(45),
);
note(
  /jarbua terapon|terapon jarbua/i,
  "Follow the lowest dark band down the body. It continues onto the tail.",
  australianSpecies(704),
);
note(
  /barred flagtail|kuhlia mugil/i,
  "Watch for groups with striped tails where waves surge across the reef.",
  australianSpecies(4457),
);
note(
  /peacock razorfish|iniistius pavo/i,
  "A small dark spot sits just below the front of the dorsal fin.",
  australianSpecies(296),
);
note(
  /porcupinefish|diodon/i,
  "Porcupinefishes have strong spines and teeth joined to form a beak.",
  australianFamily(59),
);
note(
  /milkfish|chanos chanos/i,
  "The milkfish has a small mouth and a short dorsal fin placed halfway along its body.",
  australianFamily(205),
);
note(
  /blenny|rockskipper|aspidontus|atrosalarias|blenniella|ecsenius|exallias|istiblennius|meiacanthus|plagiotremus|salarias|cirripectes|glyptoparus|petroscirtes/i,
  "Combtooth blennies have no scales. Many have tiny fleshy tufts above their eyes.",
  australianFamily(283),
);
note(
  /hawkfish|cirrhit|paracirrhites/i,
  "Hawkfish often perch on coral or rocks. Thickened rays in their side fins help support them.",
  australianFamily(124),
);
note(
  /trumpetfish|aulostomus/i,
  "A trumpetfish has a very small mouth at the end of its long snout. Look for separate spines along its back.",
  australianFamily(57),
);
note(
  /cornetfish|fistularia/i,
  "The slender filament trailing between the two tail lobes helps distinguish a cornetfish from a trumpetfish.",
  australianFamily(207),
);
note(
  /lizardfish|saurida|synodus/i,
  "Lizardfish wait near the bottom. Their sharp teeth extend even onto the tongue.",
  australianFamily(285),
);
note(
  /nudibranch|sea slug|doriprismatica|goniobranchus|hypselodoris|jorunna|phyllidi|pteraeolidia/i,
  "The two feelers on a nudibranch’s head are rhinophores. They sense chemicals in the water.",
  "https://myfwc.com/research/saltwater/mollusc/other-molluscs/sea-slugs/",
);
note(
  /pygmy devil ray|mobula munkiana/i,
  "Munk’s devil rays can gather by the thousands in the eastern Pacific.",
  "https://www.mantatrust.org/mobula-munkiana",
);
note(
  /sea urchin|^diadema\b/i,
  "Small tube feet between the spines help an urchin move over rocks.",
  aquarium + "purple-sea-urchin",
);
note(
  /jellyfish|sea nettle|cyanea|chrysaora/i,
  "Tiny stinging capsules called nematocysts help these jellies capture prey.",
  aquarium + "jellies",
);
note(
  /moray|gymnothorax/i,
  "A moray rhythmically opens its jaws to move water over its gills.",
  aquarium + "california-moray",
);
note(
  /harlequin shrimp|hymenocera/i,
  "Harlequin shrimp use their broad claws to feed on sea stars.",
  waikiki + "crustaceans/harlequin-shrimp/",
);
note(
  /maxima clam|tridacna/i,
  "Tiny algae in a giant clam’s mantle use sunlight to make food.",
  waikiki + "molluscs/giant-clam/",
);
note(
  /cleaner shrimp|lysmata amboinensis/i,
  "Fish visit cleaning stations where these shrimp pick parasites and dead skin from them.",
  "https://oceana.org/marine-life/pacific-cleaner-shrimp/",
);
note(
  /bluespotted ribbontail|taeniura lymma/i,
  "Blue spots cover the upper surface of this ray’s oval disc. Its underside is white.",
  museum + "bluespotted-ribbontail-ray/",
);
note(
  /triggerfish|balist|pseudobalistes|melichthys|odon(us)? niger|sufflamen|rhinecanthus/i,
  "A triggerfish locks its first dorsal spine upright with a smaller second spine.",
  fishes + "why-are-they-called-triggerfishes/",
);
note(
  /great barracuda|sphyraena barracuda/i,
  "Great barracudas ambush other fish with sudden bursts of speed in daylight.",
  museum + "great-barracuda/",
);
note(
  /barracuda|sphyraena/i,
  "Two widely spaced dorsal fins and a lower jaw that juts forward help identify barracudas.",
  andaman("sphyraenidae"),
);
note(
  /remora|echeneis/i,
  "A remora’s suction disc is a modified dorsal fin.",
  museum + "sharksucker/",
);
note(
  /pinnate batfish|platax pinnatus/i,
  "The black juvenile has an orange outline and tall fins. Adults turn silvery or brown with dark bars.",
  fishes + "longfin-batfish-platax-pinnatus/",
);
note(
  /batfish|platax/i,
  "The deep body looks almost circular from the side and narrow head-on.",
  andaman("ephippidae"),
);
note(
  /cardinalfish|cheilodipterus|nectamia|fowleria|archamia|zoramia|rhabdamia|\bapogon|ostorhinchus/i,
  "Male cardinalfish carry developing eggs in their mouths until they hatch.",
  "https://fishesofaustralia.net.au/Home/family/22",
);
note(
  /soldierfish|squirrelfish|neoniphon|myripristis|sargocentron/i,
  "Large eyes help these night hunters find food after sunset.",
  "https://www.wpcouncil.org/wp-content/uploads/2019/05/Appendix-Demersal-FEP-EFH-descriptions-FINAL.pdf#page=198",
);
note(
  /trevally|elagatis|rainbow runner|pompano|threadfish|caranx|carangoides|alectis|queenfish|smallspotted dart|scomberoides|trachinotus/i,
  "Jacks and trevallies can look very different in profile, but share a strongly forked tail.",
  andaman("carangidae"),
);
note(
  /tuna|gymnosarda|thunnus|mackerel|rastrelliger|scomberomorus/i,
  "Two rows of small finlets lead to the forked tail, one above the body and one below.",
  andaman("scombridae"),
);
note(
  /dartfish|fire goby|blue gudgeon|purple firefish|ptereleotris|nemateleotris/i,
  "These slender dart gobies swim just above the seabed.",
  andaman("ptereleotridae"),
);
note(
  /goby|sleeper|gobi(us|odon)|amblyeleotris|cryptocentrus|valenciennea/i,
  "Many gobies have joined pelvic fins under the body. Some reef species keep them separate.",
  andaman("gobiidae"),
);
note(
  /sweetlips|plectorhinchus|diagramma/i,
  "Small pores beneath the chin help identify members of the sweetlips family.",
  andaman("haemulidae"),
);
note(
  /\bemperor$|large-eye bream|lethrinus|gymnocranius/i,
  "In the emperor family, sharp front teeth can sit alongside grinding teeth farther back.",
  andaman("lethrinidae"),
);
note(
  /monocle bream|scolopsis/i,
  "Look for big eyes and an exposed bony edge below each eye.",
  andaman("nemipteridae"),
);
note(
  /silverbiddy|gerres\b/i,
  "A silverbiddy can extend its tiny mouth a long way forward.",
  andaman("gerreidae"),
);
note(
  /sandperch|parapercis/i,
  "Sandperches have a slender snout and bands of small teeth.",
  andaman("pinguipedidae"),
);
note(
  /dottyback|pseudochromis/i,
  "A long dorsal fin runs almost the length of a dottyback’s back.",
  andaman("pseudochromidae"),
);
note(
  /anthias|basslet|liopropoma|creolefish/i,
  "Look for three flattened spines on the gill cover.",
  andaman("serranidae"),
);
note(
  /boxfish|ostracion/i,
  "Thick scale plates fit together to form a rigid shell around a boxfish.",
  andaman("ostraciidae"),
);

note(
  /thicklip|tubelip|hemigymnus|diproctacanthus/i,
  "These wrasses can extend their mouths. In many wrasses the front teeth are especially large.",
  andaman("labridae"),
);
note(
  /chub|kyphosus/i,
  "Sea chubs often gather in large schools. Watch for the blunt snout and long dorsal fin.",
  "https://fishesofaustralia.net.au/home/family/237",
);
note(
  /bullseye|red bigeye|priacanthus/i,
  "Bigeyes have a large, slanting mouth and a covering of rough scales.",
  andaman("priacanthidae"),
);
note(
  /sea krait|laticauda/i,
  "Banded sea kraits hunt in the ocean and return to land to digest their food.",
  "https://oceana.org/marine-life/banded-sea-krait/",
);
note(
  /banded coral shrimp|stenopus hispidus/i,
  "Long white antennae attract fish to a banded coral shrimp for cleaning.",
  "https://aquarium.org/animals/banded-coral-shrimp/",
);
note(
  /dancing shrimp|rhynchocinetes durbanensis/i,
  "The beak between the eyes, called the rostrum, moves on a hinge.",
  "https://decapoda.nhm.org/pdfs/27678/27678.pdf#page=128",
);

const foa = "https://fishesofaustralia.net.au/home/species/";
note(
  /^Striped eel catfish$/i,
  "Young catfish can pack into a single moving ball. The stripes fade as the fish mature.",
  foa + "2766",
);
note(
  /^Honeycomb filefish$/i,
  "Look along the outer slope for a lone fish or a pair. The white spot near the tail can stand out even when the honeycomb pattern is faint.",
  foa + "798",
);
note(
  /^Humpback turretfish$/i,
  "Seen head-on, its armour makes a triangle. A single spine caps the high ridge on its back.",
  foa + "843",
);
note(
  /^Harlequin filefish$/i,
  "It hides among Acropora branches at night. Even its scent can resemble that of the coral.",
  foa + "812",
);
note(
  /^Coral shrimpfish$/i,
  "A transparent case stiffens its thin body. The long spine at the back has a hinge.",
  foa + "3163",
);
note(
  /^Oriental flying gurnard$/i,
  "Watch for the wavy blue markings when it opens its wide pectoral fins over the sand.",
  foa + "4640",
);
note(
  /^Urchin clingfish$/i,
  "Look between coral branches for a pale stripe that crosses the eye and runs nearly to the tail.",
  foa + "4135",
);
note(
  /^Longhorn cowfish$/i,
  "It can uncover small animals by blowing a jet of water into the sand.",
  foa + "837",
);

const measures = {
  TL: "total length",
  SL: "standard length (excluding the tail fin)",
  FL: "length to the fork of the tail",
  WD: "disc width",
};
const guideNotes = new Map(
  guideFishes.map(({ name, maximum: [cm, type], fishBase }) => [
    name,
    {
      text:
        "FishBase lists a maximum " +
        measures[type] +
        " of " +
        cm +
        " cm for this species.",
      url: "https://www.fishbase.se/summary/" + fishBase,
    },
  ]),
);

export function natureNote(name, scientificName = "") {
  if (guideNotes.has(name)) return guideNotes.get(name);
  for (const label of [name, scientificName]) {
    if (!label) continue;
    for (const [pattern, entry] of notes)
      if (pattern.test(label.trim())) return entry;
  }
  return null;
}

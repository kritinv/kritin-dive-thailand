# Dive site sources

Each page connects a game scene to frame observations, guide ranges, model references and open questions. The regions follow the [game menu](../../src/controls/navigation.js). IDs stay the same when you switch regions.

[Link register](../sources.md) · [Review queue](../review-queue.md) · [Wildlife inventory](../wildlife.md) · [Coast](../coast.md) · [Asset credits](../credits.md) · [Geography](../geography.md)

| Region | Scenes | Site records |
| --- | ---: | --- |
| [Samae San](samae-san/README.md) | 5 | [Hardeep · SS Suddhadib](samae-san/40-hardeep-ss-suddhadib.md) · [Koh Chan South Point](samae-san/31-koh-chan-south-point.md) · [Koh Rong Nang](samae-san/43-koh-rong-nang.md) · [Shark Fin Rock](samae-san/30-shark-fin-rock.md) · [Twin Ships · T94 & T95](samae-san/44-twin-ships-t94-t95.md) |
| [Rayong](rayong/README.md) | 2 | [Hin Phloeng](rayong/32-hin-phloeng.md) · [Koh Talu](rayong/33-koh-talu.md) |
| [Koh Chang](koh-chang/README.md) | 3 | [Hin Luk Bat](koh-chang/34-hin-luk-bat.md) · [Hin Raab South](koh-chang/35-hin-raab-south.md) · [HTMS Chang](koh-chang/10-htms-chang.md) |
| [Chumphon](chumphon/README.md) | 5 | [Chumphon Pinnacle](chumphon/06-chumphon-pinnacle.md) · [Hin Pae](chumphon/37-hin-pae.md) · [Koh Ngam Yai](chumphon/36-koh-ngam-yai.md) · [Ran Gai](chumphon/42-ran-gai.md) · [Ran Ped](chumphon/41-ran-ped.md) |
| [Koh Tao](koh-tao/README.md) | 10 | [Aow Leuk](koh-tao/17-aow-leuk.md) · [Green Rock](koh-tao/14-green-rock.md) · [Hin Wong Pinnacle](koh-tao/18-hin-wong-pinnacle.md) · [HTMS Sattakut](koh-tao/11-htms-sattakut.md) · [Japanese Gardens](koh-tao/15-japanese-gardens.md) · [Laem Thian](koh-tao/19-laem-thian.md) · [Sail Rock](koh-tao/07-sail-rock.md) · [Shark Island](koh-tao/16-shark-island.md) · [Southwest Pinnacle](koh-tao/12-southwest-pinnacle.md) · [White Rock](koh-tao/13-white-rock.md) |
| [Losin](losin/README.md) | 2 | [Losin Northwest](losin/38-losin-northwest.md) · [Losin South](losin/39-losin-south.md) |
| [North Andaman](north-andaman/README.md) | 7 | [Boulder City](north-andaman/26-boulder-city.md) · [Christmas Point](north-andaman/24-christmas-point.md) · [East of Eden](north-andaman/25-east-of-eden.md) · [Elephant Head Rock](north-andaman/03-elephant-head-rock.md) · [Koh Bon West Ridge](north-andaman/01-koh-bon-west-ridge.md) · [Koh Tachai Pinnacle](north-andaman/02-koh-tachai-pinnacle.md) · [Richelieu Rock](north-andaman/00-richelieu-rock.md) |
| [South Andaman](south-andaman/README.md) | 11 | [Anemone Reef](south-andaman/22-anemone-reef.md) · [Hin Daeng](south-andaman/04-hin-daeng.md) · [Hin Muang](south-andaman/05-hin-muang.md) · [King Cruiser Wreck](south-andaman/09-king-cruiser-wreck.md) · [Koh Bida Nai](south-andaman/21-koh-bida-nai.md) · [Koh Bida Nok](south-andaman/20-koh-bida-nok.md) · [Koh Dok Mai](south-andaman/23-koh-dok-mai.md) · [Koh Haa Lagoon](south-andaman/28-koh-haa-lagoon.md) · [Lak Siam](south-andaman/29-lak-siam.md) · [Racha Noi South Tip](south-andaman/27-racha-noi-south-tip.md) · [Shark Point](south-andaman/08-shark-point.md) |
| [Baja California Sur](baja-california-sur/README.md) | 3 | [El Bajo](baja-california-sur/46-el-bajo.md) · [El Cantil](baja-california-sur/47-el-cantil.md) · [Los Islotes](baja-california-sur/45-los-islotes.md) |
| [Central Atolls](central-atolls/README.md) | 3 | [Hammerhead Point](central-atolls/52-hammerhead-point.md) · [Kandooma Thila](central-atolls/49-kandooma-thila.md) · [Miyaru Kandu](central-atolls/48-miyaru-kandu.md) |
| [North Komodo](north-komodo/README.md) | 2 | [Castle Rock](north-komodo/51-castle-rock.md) · [The Cauldron](north-komodo/50-the-cauldron.md) |

## Reading the evidence

[Baja California Sur](../baja.md) and the [Maldives and Indonesia](../drift.md) use published descriptions and surveys. Regional species records support possible visitors, without establishing a sighting on the route. Written guides carry no film timestamps.

Each timestamp opens the sampled moment in the original film. A named site still leaves the camera position uncertain. Island chapters, regional footage and mixed-site films offer weaker evidence. The Losin sectors share reef footage. Ran Ped and Ran Gai share a film with undetermined shot locations. The Twin Ships footage shows the sinking from the surface. Video colour depends on camera processing and light.

Guide ranges can describe an entire island group. The simulation chooses a starting visibility in metres, which players can adjust independently of fish density. Game counts describe all generated placements at full density, including animals outside the camera view. These reconstructions are unsuitable for dive planning.

## Updating the records

For a Baja or drift map, add the primary guide and summary to the [Baja](../baja.md) or [drift](../drift.md) table, then document the evidence and limits under a heading such as `## 45 · Los Islotes`. A reviewed film takes precedence when sampled frames are added to the reference tables.

Edit the source notes in [docs](../), the [scene definitions](../../src/sites/) or both. The [Gulf audit](../gulf-audit.md) and other site notes use headings like `## 11 · HTMS Sattakut` with the matching game ID. The [Andaman audit](../andaman-audit.md) uses one row per site in its regional table. Keep unverified leads in the [review queue](../review-queue.md).

Run `npm run inventory` after changing wildlife, then `npm run sources`. Commit the generated records together with their inputs. Run `npm run check:sources` to check the records against the notes offline. The check cannot test whether a publisher still offers a video.

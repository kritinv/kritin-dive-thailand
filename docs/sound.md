# Regulator and water audio

The game generates stereo audio locally in [breathing.js](../src/divers/breathing.js). There are no external samples or network requests. The mix takes the player's perspective in both camera views.

## Scooter and bubble rings

Hold Shift underwater for a low motor tone tied to throttle. Fin noise falls as the motor takes over. A short rising tone marks the release of a ring with the period key. Both sounds are synthesized. The ring expands, drifts and breaks into smaller bubbles. The visual reference is [Vortex ring bubbles in the Journal of Fluid Mechanics](https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/abs/vortex-ring-bubbles/D7A750395438407AA8C14E682D4255F8). Travel speed, duration and the response to a push are game settings. The simulation omits contact between the ring and rock.

## What you hear

The regulator draws air through several resonant filters. Short clicks mark the valve opening and reseating. Airflow builds and then eases off, with small fluctuations in pressure. The draw stays near the centre of the stereo image. The exhaust spreads left and right as large bubbles break into clusters of smaller bubbles.

Seven different draws and exhausts form a 39.9-second loop. Each breath lasts 5.7 seconds so the exhaust starts with the player's visible plume at 2.65 seconds. The exhaust trails off after the last visible release at 4.49 seconds. On submerging, the player hears the current phase of the dive clock. A crossfade corrects drift greater than 210 milliseconds, including after a restart.

The speaker starts enabled. The first interaction unlocks sound. The speaker remembers a muted setting on this device. Entering a menu suspends playback.

On deck the sound follows footfalls and engine speed. A splash marks water entry. Underwater the surface mix fades to a low rumble beneath the regulator. The [surroundings mixer](../src/divers/soundscape.js) uses the actual distance to the floor, side walls and overhead geometry. Reef snaps grow more distinct near the bottom. Close walls add reflections, with a brighter return and occasional creaking near enclosed steel. The guide’s quieter exhaust moves across the stereo field as you turn and softens when geometry blocks the path. Fin wash follows stroke phase and current. Pushing water adds a short rush.

The soundscape is synthesized. No individual dive site has measured impulse responses or a recorded sound survey in this build.

## Visible exhaust

Each bubble starts with a short sideways impulse from the diver’s exhaust port. It then moves independently in the current. The shader varies the outline and reflection with bubble size and phase. The round and flattened shapes draw on [observations of single bubbles in clean water](https://authors.library.caltech.edu/records/jkjy2-gb368). The rise speeds, wobble and burst distribution are visual approximations for a regulator plume.

The game uses [NOAA’s pressure increment](https://oceanservice.noaa.gov/facts/pressure.html) of one atmosphere per 10.06 m. Holding temperature fixed, [Boyle’s law](https://manoa.hawaii.edu/exploringourfluidearth/physical/ocean-depths/pressure) gives the volume ratio. The radius scales with its cube root. This approximation omits gas exchange, breakup and merging.

## Measurements

These are digital levels of the 24 kHz regulator buffer, averaged over both channels and all seven cycles. They measure the signal before speaker volume controls.

| Window in each breath          |  RMS level |
| ------------------------------ | ---------: |
| Draw, 0.16–2.10 s              | −17.3 dBFS |
| Exhaust, 2.65–4.49 s           | −18.3 dBFS |
| Complete loop including pauses | −19.5 dBFS |

The largest absolute sample is 0.606 on a full scale of 1. The master output leaves ordinary levels unchanged up to 0.72 and rounds off peaks below 0.92 when sounds overlap. Run `node --test tests/audio.test.js` to check the rendered samples, stereo width, loop seams, timing and mix routing. The tests use a simulated Web Audio graph for scheduling.

## References and limits

- [Ambient Bubble Acoustics, section 10.2.3 in Noisy Oceans](https://resource.isvr.soton.ac.uk/staff/pubs/PubPDFs/2023-Roche_et_al_%28Ambient%20bubble%20acoustics%20-%20in%20Noisy%20Oceans%29%20-%202023%20-%20Bayrakci%20-%20Ambient%20Bubble%20Acoustics.pdf#page=4) describes the Minnaert resonance and damped oscillations. The game uses an approximate near-surface relationship of 3,260 Hz divided by radius in millimetres. Decay, stereo position, airflow and bubble sizes are artistic estimates. Depth-dependent pressure and interactions between bubbles are omitted.
- [timsc's underwater recording](https://freesound.org/people/timsc/sounds/274491/) and [davi-sh's GoPro recording](https://freesound.org/people/davi-sh/sounds/490661/) are listed as CC0. Their descriptions were reviewed. Both pages require sign-in to download originals. Neither recording is included or used for calibration.

# SONAVAULT Studio

**Make music. Shape the sound. Bring it to life visually.**

[**Launch the free studio**](https://sonavault-studio.netly.workers.dev/) · [Source download](https://sonavault-studio.netly.workers.dev/sonavault-source.zip) · [MIT License](LICENSE)

SONAVAULT Studio is a free, open-source, browser-based music production workstation and audio-reactive visualizer. Generate original instrumental tracks with procedural composition, then edit beats, melodies, chords, arrangements, automation, effects, mixing and mastering. Export audio and MIDI for use in your favorite DAW, or create a music visualizer video directly in the studio.

Built for beatmakers, independent musicians, electronic music producers, creative coders and anyone exploring generative music. No AI model, account, subscription, server, sample pack or external dependencies required. Your projects and audio processing stay in your browser.

### Highlights

- **Procedural music generation:** 36 genres, evolving song sections, harmonies, groove variations and humanized timing.
- **Browser DAW workflow:** a 12-track step sequencer, piano roll, arrangement timeline and 84 editable automation lanes.
- **Sound synthesis and effects:** synthesized drums, physical-model guitar and bass, FM keys, strings, pads, Reese bass and more; filter resonance, compression, chorus, tremolo, delay, reverb, saturation and sidechain ducking.
- **Mixing and mastering:** channel mixer, master dynamics, gated loudness estimation and peak-guarded export.
- **Audio visualizer:** 44 reactive visual styles including 23 perspective-rendered 3D scenes, a music-synchronized scene director, transitions, motion/detail/color controls and video recording with the music.
- **Open export formats:** WAV, MIDI, stems, JSON projects, PNG and supported video formats.

**Built with:** JavaScript, Web Audio API, Canvas and MediaRecorder. Local-first, dependency-free and easy to self-host.

## v3.4 workflow

1. **Compose:** choose one of 36 genres, root, scale, tempo, swing and complexity. Choose a song form and sound palette. Generate eight pattern variations across 12 tracks (Groove, Fill, Hook, Break, Intro, Build, Drop, Outro). Edit the 16-step grid and piano roll; adjust note velocity, gate, ratchets, microtiming and chord voicings (including power fifths). Audition a one-bar loop.
2. **Arrange:** configure 8–64 bars and per-bar pattern/clip selections. Choose Genre-aware song, Club / drops, Progressive journey, or Cinematic score. Section-relative harmonic phrases, motif variation, call-and-response, cadence notes, selective fills, voice leading and energy-based automation create deliberate development. Click individual harmony cells to override the root in a particular bar.
3. **Automate:** in Arrangement, choose a track and parameter. Draw or enter points for each bar; seven automation lanes per instrument (gain, filter, pan, delay, reverb, resonance and chorus) interpolate across bars. Generate, rise, fall, wave and reset controls. 
4. **Sound design:** select from 59 pitched presets (including the classic preset) or 11 drum-kit presets (including classic), audition an individual instrument and shape high/low-pass filters, resonance, saturation, compression, stereo chorus, tremolo, variable tempo-synced delay, reverb and kick-triggered ducking. Pianos, mallets and plucked instruments use cached velocity-layer additive samples with distinct harmonic envelopes and inharmonic partials. Winds, bowed strings, brass, choir and evolving synths use harmonic spectral models, vibrato, body resonance, and animated filters; guitar and bass use synthesized plucked strings. The built-in instruments are original procedural models, not recordings; acoustic emulations remain approximations. Optionally load your own uncompressed GM SoundFont (.sf2) from Effects to use recorded multisamples on compatible acoustic instrument and drum presets.
5. **Mix/master:** channel level, pan, mute/solo; a separate stereo master strip, output level meter and global master FX rack; master EQ, dynamics, output gain and four optional loudness targets with estimated LUFS and conservative peak guarding.
6. **Visualize:** choose one of 44 audio-reactive styles, colors, detail, motion speed and aspect ratios. Use the Visual director to switch styles on beats, bars, melodies, drums or sections. Record the canvas with audio in real time (WebM or MP4 when supported), or export a short first-4/8/16-bar preview.
7. **Export:** 44.1 kHz stereo, 16-bit WAV; MIDI notes, drums and CC automation on eight pitched channels (DAW mapping may vary); 12 individual stereo WAV stems in a ZIP (120-second limit); portable JSON project; PNG or music video.

**Generate full track replaces patterns, harmony, arrangement, automation, mix and mastering settings.** Complexity controls procedural note choices, voicings, density and transitions at generation time. Edits are included on the next playback or render. Stop and restart to audition changes. Existing v1–v3.1 projects migrate on opening, preserving their pattern data, arrangement and selected sounds. Click Generate full track for the v3.3 sound and arrangement engine; choosing a sound palette resets the selected channel sounds and mix settings. The Developed harmony & phrase variation switch enables the new composer on older projects and regenerates the arrangement. The Arrangement page includes a switch for seeded bar-to-bar humanization.

## Browser playback compatibility and release checks

If a full song takes a while to prepare, the transport shows instrument, audio and mastering progress beside Play. **4-bar preview** auditions an unchanged project's first four bars without truncating the saved arrangement. If the browser pauses audio, click Play again; the rendered full mix is cached until the project changes. Playback does not depend on video capture support. A silent render reports its state rather than pretending to play.

Opening the studio (including audio diagnostics) does not rewrite the stored project. Edits and explicit Save continue local autosave after a successful load. If saved data cannot be opened or changes in another tab, the studio pauses autosave and provides a recovery panel to download the original value and back up the current workspace. Replacing the saved value requires the user to request a recovery download and explicitly confirm replacement. Never clear Safari site data just to troubleshoot audio.

If Safari shows playback but is silent, open **No sound? Audio compatibility player** or add `?audio=1` to the studio URL. Load the two-second speaker test and click Listen. If it is audible, prepare the four-bar preview or full song and click Listen again. The native WAV player bypasses the real-time Web Audio output graph; it does not change the existing project or drive synchronized visuals. If even the tone is silent, check tab mute and system audio output.

The browser regression workflow checks actual Play/Stop, nonzero analyser output, stereo WAV output the four-bar master FX preview, and native speaker and mix playback in both Chromium and WebKit, plus existing procedural regression suites. This Linux WebKit check is not a substitute for a macOS Safari test. Test-only dependencies do not ship with the app. Do not deploy unverified changes.

## Version 3.4 — Master bus & automatic creative collections

### Master / main output

The twelve musical channels and their sends feed one master stereo bus. In Effects, choose **Master / entire mix**, or use the new master strip in Mixing. The bypassable global effects rack is independent of individual channels and is placed before existing master EQ, compressor, output gain and limiter.

- Seven presets (including Clean/bypass), high/low-pass and resonance, saturation, chorus, beat modulation, tempo echo, filtered feedback and stereo reverb.
- Optional phrase-aware master filter rise, beat-synced filter pulse or breakdown wash automation. Global automation follows the actual song form and tempo.
- Master processing is included in playback, final WAV and video soundtrack. Individual channel stems remain separate from global master processing. Enabled racks extend the render tail to 3.2 s with a fade and conservative sample-peak guard.
- Old projects and new projects start with the rack bypassed. It is preserved by Auto master and sound-palette changes; explicitly select a rack preset or enable it.

### Weekly creative collections

Open **Fresh music & visual collections**. Every UTC Monday, eight original seeded music/visual collections are generated from the same procedural engine, with distinct genres, song forms, tempos, keys, arrangements, sounds and visual geometry recipes. **Load song** explicitly replaces the current music after confirmation; **Apply visuals** is independent of the music. No remote executable code, external samples, paid APIs, model API keys, or user project data are used.

**3D Generative Atlas** adds six algorithmic shape families (orb, torus, ribbon, lattice, spire, vortex), editable symmetry, depth and twist. Seeded geometry, movement, color and director transitions are reproducible in project exports.

### Automatic publishing & guardrails

The public repository includes `.github/workflows/weekly-catalog.yml` (UTC Mondays, 08:23) and a manual workflow dispatch. It runs on a standard public GitHub Actions runner, derives the collection using dependency-free Node.js and the same in-browser composition engine, validates the manifest, and tests song events, visual geometry and master effects. After the engine and both browser gates pass, it may commit only `packs/catalog.json` and `packs/library.json`. Browser test dependencies are test-only; it does not rewrite app source, publish external media or require Cloudflare/API tokens. The existing hosted app reads the current small public catalog from GitHub; an inaccessible, stale or invalid manifest falls back to deterministic local generation. Local weekly generation still works if GitHub pauses the workflow or a clock/network issue occurs. GitHub Actions scheduling and raw file delivery can be delayed; a current published catalog is not necessary to use the app.

To regenerate and check locally:

```sh
node scripts/refresh-catalog.cjs
node tests/master-catalog.cjs
node tests/production.cjs
```

To pause repository publishing, disable the weekly workflow in GitHub Actions. Local generation continues automatically. Core code releases are still maintainer-controlled; the unattended publisher only changes validated preset data. Public catalog updates do not replace saved projects or transfer generated audio.

## Version 3.3.1 — Audio balance & stereo depth

- Reduced low-end masking, raised lead and harmony levels, widened the mid/high side signal while keeping bass centered, and added editable stereo width in Mastering. The updated default mix includes a gentle low shelf and high shelf. Preserves existing project settings until choosing a new performance mode or regenerating.
- Verified real 44.1 kHz stereo WAV export from the hosted studio and a 136-preset local SoundFont; added defensive SF2 limits and current sound engine indicator.

## Version 3.3 — Studio performance

- Studio performance, Live ensemble and Electronic precision modes add chord-aware melodic motifs, registral voice leading, counterpoint with breathing room, phrased bass lines and articulation. Classic mode preserves earlier pattern interpretation; manual edited notes are not rewritten.
- 36 genre presets (adds R&B, Bossa Nova, Progressive Rock, Post Rock, Future Garage, Deep House, Downtempo, Afrobeats and Folk), 59 pitched presets and 11 kits.
- Original round-robin modal percussion models, frequency-conscious channel EQ, filtered delay, improved stereo room impulse, section-entry risers, impact and fill transitions, and updated gain staging. Four loudness targets (-18, -16, -14, -11 LUFS estimated) with a lookahead peak envelope and conservative interpolated peak guard. Actual LUFS varies with the material and limiting; this isn't a certified true-peak meter.
- Local SoundFont 2 support: load an uncompressed .sf2 bank (max 128 MB) from Effects. Compatible General MIDI presets use sample key/velocity zones, basic tuning, loops, filter and volume envelope; missing/unsupported patches or electronic sounds fall back to original synthesis. Complex modulators, SF3 compression and all SoundFont features are not supported. Banks are session-only, remain on-device, and are not included in project backups or the MIT source. Use a bank whose license fits your intended release.
- Eight new original visual scenes: Chromatic Dunes, Kinetic Cubes, Jellyfish, Asteroid Belt, Ribbon Lattice, Prismatic Rain, Spectrum Petri Dish and Spectral Typography. All work with the existing beat/bar/section director.
- Existing saved projects retain classic performance mode on migration; choose a new performance mode or regenerate. New projects default to Studio performance. The app remains dependency-free and offline-capable.
- QA: `node tests/smoke.cjs`, `node tests/production.cjs /path/to/your/test.sf2`. Optional real-browser WAV harness: `CHROMIUM=/path/to/chromium node tests/render.cjs index.html ./qa "Jazz Fusion" "Alternative Rock" "Drum & Bass"` (requires developer-installed Playwright and Chromium; no runtime dependencies).
 
## Version 3.2.1

- Song section lengths are allocated together so even short arrangements retain a proper finale or second drop.
- Responsive project controls fit long song-form and sound-palette labels.
- Instrument preparation periodically yields to keep the UI responsive, reports preparation/rendering progress and reuses a bounded 24 MiB cache of procedural instrument buffers across renders.
- [Try a fresh demo](https://sonavault-studio.netly.workers.dev/?demo=1) without reading or overwriting the locally saved project. Use Backup to download demo projects.
- Run the dependency-free regression checks with `node tests/smoke.cjs`. They exercise 2,268 generated song configurations, note events, director timing, instrument models and canvas geometry; this is not a substitute for actual browser/audio testing.

## Genres and visuals

Hip Hop, Trap, Afro House, Neo Soul, Indie Pop, Techno, Ambient, Rock, Alternative Rock, Punk Rock, Electronic, Drum & Bass, Liquid DnB, House, UK Garage, Dubstep, Funk, Reggae, Cinematic, Jazz Fusion, Disco, Lo-fi, Trance, Synthwave, Latin Pop, Bollywood Fusion and Orchestral.

The original 13 styles remain (Orbital, Spectrum, Waveform, Tunnel, Particles, 3D Nebula, 3D Terrain, 3D Torus, 3D City, 3D Vortex, 3D Crystal, Kaleidoscope and Silk Ribbons). Version 3.1 adds **3D Starflight, 3D Helix, 3D Audio Sphere, 3D Prism Palace, 3D Fractal Garden, Aurora Veils, Liquid Bloom, Circuit Rain, Solar Flare and Fractal Bloom**. 3D scenes use perspective projection and animated geometry drawn to Canvas, so recording and image export work through the existing canvas pipeline without 3D libraries or a GPU requirement.

### Version 3.2 additions

**12 new scenes:** 3D Ocean World, 3D Attractor, 3D Neon Cathedral, 3D Orbital Rings, 3D Morphing Sculpture, 3D Spectral Canyon, Chromatic Ink, Geometric Mosaic, Warp Drive, Mandala Pulse, Fireflies and Nebula Clouds.

**27 new instrument sounds:** Concert Piano, Felt Piano, Wurlitzer, Clavinet, Vibraphone, Marimba, Kalimba, Concert Harp, Nylon Guitar, Sitar, Music Box, Bowed Violin, Cello, Flute, Clarinet, Alto Sax, Muted Trumpet, French Horn, Choir Vowels, FM Mallet, Resonant Pluck, Evolving Lead, Wavetable Motion, Granular Pad, Tape Keys, Growl Bass and Slap Bass.

Four new kits: Vintage funk, Deep house, Orchestral percussion and World percussion. The 12 flexible tracks still use the same editor and exports; each can choose from the appropriate instrument or drum-kit library. The palette selection offers genre-based, acoustic/organic, hybrid and electronic sound design. MIDI program numbers are approximations and may vary in external DAWs.

## Visual director

Open stage 06 (Visualizer) and select **Change scene**:

- **Single scene:** preserve the chosen visual for the entire video.
- **Every beat / 2 beats / bar / 2 bars / 4 bars:** cuts exactly on the musical grid.
- **Melody hits:** switch on the scheduled onsets of the lead and arpeggio, all pitched instruments, or one chosen melodic track. Mute/solo and arrangement settings are respected.
- **Kick / snare hits:** switch on drum transients scheduled by the sequencer.
- **Song section changes:** change at the start of a new song section.
- **Smart director:** combine section boundaries, two-bar phrases and strong melody hits in energetic sections.

Choose all scenes, 3D-only, 2D-only or a custom collection. Select seeded shuffle or cycle order; use New scene order for another deterministic sequence. The first scene follows the selected style if it belongs to the collection. Minimum hit spacing prevents rapid changes, and a very short threshold groups virtually simultaneous hits. Hard cut, crossfade, dip and zoom blend transitions are available; transitions shorten automatically for frequent cuts. Optional accent rotation creates a changing color palette.

The cue timeline lists upcoming scenes, while the preview shows the current scene and upcoming cut. Idle preview demonstrates the song clock using simulated spectrum data; actual playback and video capture use the real audio analyser. The same arrangement and seeded director are used throughout recording. A short video preview lets you test the director before recording the entire track. Existing projects preserve their single-scene setting unless you enable the director.

## Run locally

Clone or [download the repository](https://github.com/iamdinakar/sonavault-studio/archive/refs/heads/main.zip):

```sh
git clone https://github.com/iamdinakar/sonavault-studio.git
cd sonavault-studio
```

Open `index.html` in a modern browser. For the most reliable audio and video APIs, use a local server:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. No install/build step.

## Deploy

Upload `index.html` to a Cloudflare static asset Worker, or upload the folder on Netlify. A Netlify configuration is included. Free-tier hosting policies still apply. No AI, function, storage or database usage is required.

## Limitations and privacy

All composition, synthesis, audio processing and exports are local. Project data autosaves in localStorage; export a JSON backup before clearing browser data. Audio render duration depends on the device and project size; dense 12-track projects with chorus and reverb can take longer to render. The guitar, drum and other instruments are procedural approximations, not recorded instrument libraries. Mixer meters indicate pattern activity, not measured per-channel audio amplitude. Mastering uses a basic DSP chain rather than certified LUFS/true peak. Stems omit the master chain. Video capture codec support and frame rate vary by browser/device; Chrome/Edge recommended. Complex visuals and transitions may require a lower detail setting on slower devices. Keep the tab open and visible, stop recording to save an early clip. Full audio sample import, VST/plugin hosting, multitrack recording and collaboration are not implemented.

## Contribute

Try the studio, share your creations and help improve SONAVAULT. [Report a bug or suggest a feature](https://github.com/iamdinakar/sonavault-studio/issues), fork the project, or submit a pull request. Ideas for new genres, instruments, procedural arrangements, automation curves, visualization styles, accessibility and export improvements are welcome.

If the project is useful to you, consider starring it to help other musicians and developers discover it.

## License

[MIT](LICENSE). Contributions, experimentation, forks, remixes and commercial use are welcome under the license terms.

## Version 3.5 — Expanding sound and visual library, reliable transport

Open **Expanding sound & visual library** on any stage. Choose Instruments, Channel effects, Master effects or Visual recipes, choose a preset and a destination channel where appropriate, then Apply preset. The first edition adds ten original instruments (eight pitched, two rotating percussion), six effect chains (three channel, three master) and six audio-reactive scene recipes. Every subsequent verified UTC Monday edition appends another 22 presets; older editions remain available. This is an expanding library of editable patches and recipes, not 22 new engine algorithms each week. The v1 manifest is bounded to 260 weekly releases (five years); the next schema should be reviewed before extending the limit.

The synthesis uses original band-limited harmonic waveforms, ADSR, velocity, modulation, inharmonic partials and synthesized percussion. It does not fetch audio, arbitrary shaders, plugins, or code. The deterministic manifest contains only dates, counts and recipe checksums; matching releases are reconstructed by the MIT engine. Old manifests cannot roll back cached releases. The app retains the bundled tested baseline and cached verified releases offline. Applied patch settings are embedded in project JSON to remain portable. Picking a built-in instrument removes its library patch; oscillator override takes precedence. MIDI export uses a compatible General MIDI fallback, not the custom timbre.

The weekly workflow generates both candidate files, validates schema/ranges and reproducibility, runs the existing production and master regressions, tests 32 release weeks for unique sounds and finite geometry, then uses real Chromium and WebKit Web Audio and Canvas to test the first and latest releases, audio non-silence/peak limits, distinct PCM, visual pixel motion, playback transport and project compatibility. Only the two catalog JSON files can be automatically committed, and only after every test passes. Source changes remain human-reviewed. The pure Node tests use the original MIT studio engine and Node.js (MIT); browser QA uses [Playwright](https://github.com/microsoft/playwright/blob/main/LICENSE) (Apache-2.0, dev-only) and browser engines. No API keys, external audio samples, model weights, paid API calls or runtime dependencies. Public GitHub Actions scheduling may be delayed or disabled after inactivity; the last verified release remains accessible.


Playback uses the Dots native WAV fallback and protected project storage. Recording capture nodes are created only when recording, then disconnected on completion or failure. Both engines must pass playback, 32-bar rendering, library DSP/Canvas, and storage regressions before each automated catalog publication.


## Independent daily maintenance and incidents

The existing **Browser playback regression** workflow also runs daily at **15:17 UTC**, without a computer or ChatGPT session. Standard GitHub-hosted runners are free for public repositories ([billing documentation](https://docs.github.com/en/actions/concepts/billing-and-usage)); all jobs are gated on public visibility to avoid introducing paid private-runner usage. Daily checks make no commits, deploys or setting changes. The separate weekly catalog workflow remains the sole data-only publisher. GitHub schedules can be delayed or disabled after prolonged repository inactivity: check actual `schedule` runs, not just the latest green push or manual run.

Each daily run checks the existing Node engine suite and Chromium/WebKit playback, export, Canvas and saved-project regressions. A separate bounded HTTP check requests the actual hosted studio and the two public GitHub manifests the app reads. It verifies status, media type, expected studio controls, basic manifest structure and SHA-256 digests; the logs contain only test metadata, not response contents. It does not execute remote source, touch projects, publish audio or prove production audio playback. Browser tests use local trusted source and synthetic fixtures; Linux WebKit is not a native Safari device. The app can continue with its verified local library if remote manifests are temporarily unavailable. Treat a failed remote manifest check separately from an unavailable studio. Inspect delayed weekly publication separately from transport availability.

**Incident handling:** Start from the exact failed job and deployed version; capture the timestamp, observable symptom, affected engine/version, scope and safe reproduction using test fixtures. Compare with the last verified release and distinguish confirmed cause from hypotheses. Make the smallest fix on a branch and add a regression test that fails on the old code and passes on the fix. Do not weaken compatibility, sound-quality or saved-project gates to pass CI. Preserve last known good production until the complete suite passes; verify the public entry point after a maintainer-approved release. For unresolved incidents keep the failing candidate out of production. Add a concise entry in the fixing PR or this runbook with impact, cause/evidence, fix, prevention/test, release result and remaining limitations; never include private project data or credentials. An earlier silent Safari transport incident is covered by the native WAV fallback and cross-engine audio regression, while the dense rendering performance work remains gated until sound-quality and timing checks pass.

## Version 3.5.1 — Lossless render performance

Fast (default), Balanced and Responsive scheduling all retain the same 44.1 kHz full-quality DSP and note timing. A local background worker precomputes original modeled instrument PCM with the same mathematical algorithm and bounded caches; unsupported browsers fall back to the identical synchronous synthesis. Preview/full-mix buffers are reused when all audio-relevant project fields and the local SoundFont bank match, even if the name or visual recipe changes. Stop cancels graph preparation; an already-running native OfflineAudioContext render must finish before it can be discarded.

The release workflow benchmarks immutable Dots and 3.5 builds against the current build in both browser engines, includes a 64-bar dense mix with simulated timer throttling, compares sample rate, duration, PCM, peak/RMS, tests warm-cache reuse and fails on performance regression. No paid API, additional runtime dependencies or server processing. Actual timings depend on device and browser resources.

For larger arrangements the dry instrument sources render in bounded parallel per-track Web Audio contexts. The same full sample rate, note times, channel inserts, shared reverb and final master bus are retained; active SoundFont banks, large memory footprints or unsupported contexts use the original single-pass renderer to preserve channel layout and fidelity.

### Transport feedback correction (Dec 27, 2026)
The 3.5.1 live four-bar preview stopped and reset its clock but retained the playing message, including the screen-reader status. A synthetic fixture reproduced the same failure against ac5a78c. The stop path now reports stopped only when studio audio had been active, normal end reports finished, and the main Stop control updates active native audio feedback. Idle Stop preserves other messages; preparation cancellation and recording completion retain their own status. Audio render, project storage, parameters and weekly catalog are unchanged. Regression coverage exercises these states in the dependency-free smoke suite and the existing real Chromium/WebKit play, preview and native-player checks. An update is eligible for release only after those existing gates (including unchanged PCM and speed checks) pass. If a release fails, recover with the previously verified 3.5.1 static archive and source ZIP. This is a feedback-only fix, not evidence of a new macOS Safari audio failure.


### Dec 28, 2026: Prevent false health failures after a skipped library week

The HTTP monitor on main at `6b31619` rejected synthetic Dec 21 and Jan 4 releases with `library release data invalid` because it required adjacent Monday entries. The producer appends only the edition it actually tests that week, and the app accepts strictly increasing valid Monday dates with verified generated content. This was a monitoring mismatch, not a studio outage or evidence of a failed Dec 28 publishing job.

The monitor now accepts nonconsecutive valid Mondays, still rejects duplicate, reversed and invalid dates, and retains schema, count and digest-format checks. The receipt reports historic `skippedWeeks` between verified markers separately from current publication lag for each manifest (`0` current, positive behind, negative ahead, measured against Monday UTC). A lagging receipt during the scheduled release window is not evidence that the publisher failed; check the actual GitHub Actions event and both remote manifests. No marker is backfilled or claimed as verified automatically. The weekly publisher, studio, browser and audio checks are unchanged. The synthetic gap, invalid ordering/dates and UTC boundary are covered by the HTTP fixture suite.

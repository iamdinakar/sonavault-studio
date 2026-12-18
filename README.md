# SONAVAULT Studio

**[Launch SONAVAULT](https://sonavault-studio.netly.workers.dev/)**

Local-first, procedural music production and audio-reactive visualizer. An original, open-source browser studio that takes you from a beat to a finished instrumental and its music video. No backend, subscription, model API, sample pack or dependencies. Runs in the browser using Web Audio, Canvas and MediaRecorder.

## v2.0 workflow

1. **Compose:** choose one of seven genres, root, scale, tempo, swing and complexity. Generate eight instrument patterns (Groove, Fill, Hook, Break, Intro, Build, Drop, Outro). Edit the 16-step grid and piano roll; adjust note velocity, gate, ratchets, microtiming and chord voicings. Audition a one-bar loop.
2. **Arrange:** configure 8–64 bars and per-bar pattern/clip selections. The generator composes an eight-bar harmonic phrase and evolving sections with fills, breakdowns, builds and drops.
3. **Automate:** in Arrangement, choose a track and parameter. Draw or enter points for each bar; five automation lanes per instrument (gain multiplier, filter multiplier, pan offset, delay send offset and reverb send offset) interpolate across bars. Generate, rise, fall, wave and reset controls. 
4. **Sound design:** per-channel filters, saturation, delay, reverb and, for pitched instruments, oscillator type and kick-triggered ducking.
5. **Mix/master:** channel level, pan, mute/solo; master EQ, dynamics, output gain and optional peak normalization.
6. **Visualize:** choose one of five audio-reactive styles, colors and aspect ratios. Record the canvas with audio in real time (WebM or MP4 when supported).
7. **Export:** 44.1 kHz stereo, 16-bit WAV; MIDI notes, drums and CC automation on four pitched channels (DAW mapping may vary); eight individual stereo WAV stems in a ZIP (120-second limit); portable JSON project; PNG or music video.

**Generate full track replaces patterns, harmony, arrangement, automation, mix and mastering settings.** Complexity controls procedural note choices, voicings, density and transitions at generation time. Edits are included on the next playback or render. Stop and restart to audition changes. Existing v1 projects migrate on opening without replacing their patterns; click Generate full track to create a new v2 arrangement.

## Run locally

Open `index.html` in a modern browser. For the most reliable audio and video APIs, use a local server:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. No install/build step.

## Deploy

Upload `index.html` to a Cloudflare static asset Worker, or upload the folder on Netlify. A Netlify configuration is included. Free-tier hosting policies still apply. No AI, function, storage or database usage is required.

## Limitations and privacy

All composition, synthesis, audio processing and exports are local. Project data autosaves in localStorage; export a JSON backup before clearing browser data. Audio render duration depends on the device and project size. Mixer meters indicate pattern activity, not measured per-channel audio amplitude. Mastering uses a basic DSP chain rather than certified LUFS/true peak. Stems omit the master chain. Video capture codec support varies; Chrome/Edge recommended. Keep the tab open and visible, stop recording to save an early clip. Full audio sample import, VST/plugin hosting, multitrack recording and collaboration are not implemented.

## License

[MIT](LICENSE). Contributions, experimentation, forks, remixes and commercial use are welcome under the license terms.

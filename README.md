# SONAVAULT Studio

**Make music. Shape the sound. Bring it to life visually.**

[**Launch the free studio**](https://sonavault-studio.netly.workers.dev/) · [Source download](https://sonavault-studio.netly.workers.dev/sonavault-source.zip) · [MIT License](LICENSE)

SONAVAULT Studio is a free, open-source, browser-based music production workstation and audio-reactive visualizer. Generate original instrumental tracks with procedural composition, then edit beats, melodies, chords, arrangements, automation, effects, mixing and mastering. Export audio and MIDI for use in your favorite DAW, or create a music visualizer video directly in the studio.

Built for beatmakers, independent musicians, electronic music producers, creative coders and anyone exploring generative music. No AI model, account, subscription, server, sample pack or external dependencies required. Your projects and audio processing stay in your browser.

### Highlights

- **Procedural music generation:** seven genres, evolving song sections, harmonies, groove variations and humanized timing.
- **Browser DAW workflow:** an eight-track step sequencer, piano roll, arrangement timeline and 40 editable automation lanes.
- **Sound synthesis and effects:** Web Audio API instruments, filters, delay, reverb, saturation and sidechain ducking.
- **Mixing and mastering:** channel mixer, master dynamics and peak-normalized export.
- **Audio visualizer:** five reactive visual styles and video recording with the music.
- **Open export formats:** WAV, MIDI, stems, JSON projects, PNG and supported video formats.

**Built with:** JavaScript, Web Audio API, Canvas and MediaRecorder. Local-first, dependency-free and easy to self-host.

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

All composition, synthesis, audio processing and exports are local. Project data autosaves in localStorage; export a JSON backup before clearing browser data. Audio render duration depends on the device and project size. Mixer meters indicate pattern activity, not measured per-channel audio amplitude. Mastering uses a basic DSP chain rather than certified LUFS/true peak. Stems omit the master chain. Video capture codec support varies; Chrome/Edge recommended. Keep the tab open and visible, stop recording to save an early clip. Full audio sample import, VST/plugin hosting, multitrack recording and collaboration are not implemented.

## Contribute

Try the studio, share your creations and help improve SONAVAULT. [Report a bug or suggest a feature](https://github.com/iamdinakar/sonavault-studio/issues), fork the project, or submit a pull request. Ideas for new genres, instruments, procedural arrangements, automation curves, visualization styles, accessibility and export improvements are welcome.

If the project is useful to you, consider starring it to help other musicians and developers discover it.

## License

[MIT](LICENSE). Contributions, experimentation, forks, remixes and commercial use are welcome under the license terms.

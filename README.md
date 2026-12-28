# Signal Bench

Interactive signal processing tools for students and teachers. Change a signal and see what happens in the **time domain** and the **frequency domain** straight away.

**Open it here: https://khaledmahmudkm.github.io/signalbench/**

Everything runs in the browser. There is nothing to install and no account to create.

![The Signal Bench home page](docs/home.png)

## The apps

| App | What you can do |
|---|---|
| [Sine Wave](https://khaledmahmudkm.github.io/signalbench/sine/) | Change amplitude, frequency and phase, and compare one-sided and two-sided spectra |
| [Combining Sine Waves](https://khaledmahmudkm.github.io/signalbench/combine/) | Add up to five waves, hear the mix, and explore aliasing and spectral leakage |
| [Fourier Analysis](https://khaledmahmudkm.github.io/signalbench/fourier/) | Build rectangular, triangular and sawtooth waves one harmonic at a time |
| [Sampling and Quantization](https://khaledmahmudkm.github.io/signalbench/sampling/) | Turn a wave into bits, and see and hear aliasing and quantization noise |
| [Audio Recorder](https://khaledmahmudkm.github.io/signalbench/record/) | Record sound or open an audio file, and analyze any part of it, with a spectrogram |
| [Filters](https://khaledmahmudkm.github.io/signalbench/filters/) | Apply low-pass, high-pass, band-pass and band-stop filters to test signals or audio files |
| [DTMF](https://khaledmahmudkm.github.io/signalbench/dtmf/) | Press telephone keys, hear the tones, and find both frequencies |
| [Analog Modulation](https://khaledmahmudkm.github.io/signalbench/analog/) | Compare AM, DSB-SC and FM of a tone |
| [Multipath](https://khaledmahmudkm.github.io/signalbench/multipath/) | Combine a direct signal with delayed copies and see fading |
| [Line Coding](https://khaledmahmudkm.github.io/signalbench/linecode/) | Compare 11 line codes, including NRZ, AMI, Manchester and MLT-3 |
| [Digital Modulation](https://khaledmahmudkm.github.io/signalbench/digital/) | Send text or bits with ASK, PSK and FSK, in binary or 4-ary form |
| [Noise and Constellations](https://khaledmahmudkm.github.io/signalbench/noise/) | Add noise to PSK and QAM, count bit errors, and compare with theory and the Shannon limit |
| [Spread Spectrum](https://khaledmahmudkm.github.io/signalbench/dsss/) | Spread data with a PN code, add a jammer, and recover the bits |
| [Polar Plots](https://khaledmahmudkm.github.io/signalbench/polar/) | Plot polar equations written in MATLAB syntax |
| [Antenna Patterns](https://khaledmahmudkm.github.io/signalbench/antenna/) | Shape a beam from cosine harmonics, rotate it, and measure beamwidth, lobes and directivity |

![Digital Modulation app](docs/digital.png)

## Lecture view

Fourier Analysis and Analog Modulation have a **Lecture view** button that fills the screen with large graphs for a projector. Press 1 to 9 to show one graph, 0 to show them all, and Esc to leave. To open an app directly in this view, add `?view=lecture` to its address, before any `#`.

## For teaching

- **Equations:** each app lists the equations behind it, and most show the equation of the current signal as you change it.
- **Things to try:** each app has 8 to 11 short exercises. Many have a "Set this up" link that applies the settings for you.
- **Check your understanding:** each app ends with a six-question quiz. Answers and explanations appear after the student submits.
- **Copy link:** copies an address that reopens the app with your current settings. Use it in lab sheets, slides or student submissions.
- **Save any graph:** copy it as an image, or save it as PNG, SVG or CSV.

## Privacy

Signals are created and analyzed on your own device. Sound that you record or open is never uploaded. The site loads nothing from other websites.

## How spectra are scaled

Spectra are one-sided, except where Sine Wave is set to two-sided. A 10 V sine wave reads 10 V in amplitude, or 50 W in power into 1 ohm.

## Run it on your own computer

Download the repository and open `index.html`. If the browser blocks the microphone in the Audio Recorder, start a local server in the folder and open http://localhost:8000:

```
python -m http.server
```

## For developers

Plain HTML, CSS and JavaScript, with no build step. The one library is [KaTeX](https://katex.org), which draws the equations. It is included in the repository.

```
index.html, app.js, style.css   home page and colours
units.js                        list of apps shown on the home page
assets/signal.js                FFT and spectrum functions
assets/plot.js                  graphs, hover values, and saving as PNG, SVG and CSV
assets/ui.js                    controls, saved settings and Copy link
assets/audio.js                 sound output
assets/quiz.js                  the quiz at the end of each app
assets/math.js                  equations, written in LaTeX
assets/app.css                  layout and controls for the app pages
assets/fonts/                   the IBM Plex Sans font
assets/katex/                   the KaTeX library
sine/, combine/, fourier/ ...   one folder per app
```

To change an equation, edit the LaTeX inside any element with `class="tex"` in the app's `index.html`.

To change a quiz, edit the `quiz.js` file in the app's folder.

To add an app, copy an existing app folder, change its `index.html` and `app.js`, and add a card in `units.js`.

## License

© 2026 Khaled Mahmud. Released under the [MIT License](LICENSE): you may use, change and share it, as long as you keep the copyright notice.

The IBM Plex Sans font is © IBM Corp. and has its own licence, the [SIL Open Font License](assets/fonts/LICENSE.txt). KaTeX is © Khan Academy and other contributors, also under the [MIT License](assets/katex/LICENSE.txt).

# Signal Bench

Interactive signal processing tools for students and teachers. Change a signal and see what happens in the **time domain** and the **frequency domain** straight away.

**Open it here: https://khaledmahmudkm.github.io/signalbench/**

Everything runs in the browser. There is nothing to install and no account to create.

![The Signal Bench home page](docs/home.png)

## The apps

### Signals and spectra

| App | What you can do |
|---|---|
| [Sine Wave](https://khaledmahmudkm.github.io/signalbench/sine/) | Change amplitude, frequency and phase, and compare one-sided and two-sided spectra |
| [Combining Sine Waves](https://khaledmahmudkm.github.io/signalbench/combine/) | Add up to five waves, hear the mix, and explore aliasing and spectral leakage |
| [Fourier Analysis](https://khaledmahmudkm.github.io/signalbench/fourier/) | Build rectangular, triangular and sawtooth waves one harmonic at a time |
| [Filters](https://khaledmahmudkm.github.io/signalbench/filters/) | Apply low-pass, high-pass, band-pass and band-stop filters to test signals or audio files |

### Sound and sampling

| App | What you can do |
|---|---|
| [Sampling and Quantization](https://khaledmahmudkm.github.io/signalbench/sampling/) | Turn a wave into bits, and see and hear aliasing and quantization noise |
| [Audio Recorder](https://khaledmahmudkm.github.io/signalbench/record/) | Record sound or open an audio file, and analyze any part of it, with a spectrogram |
| [DTMF](https://khaledmahmudkm.github.io/signalbench/dtmf/) | Press telephone keys, hear the tones, and find both frequencies |

### Sending data

| App | What you can do |
|---|---|
| [Line Coding](https://khaledmahmudkm.github.io/signalbench/linecode/) | Compare 11 line codes, including NRZ, AMI, Manchester and MLT-3 |
| [Analog Modulation](https://khaledmahmudkm.github.io/signalbench/analog/) | Compare AM, DSB-SC and FM of a tone |
| [Digital Modulation](https://khaledmahmudkm.github.io/signalbench/digital/) | Send text or bits with ASK, PSK and FSK, in binary or 4-ary form |
| [Noise and Constellations](https://khaledmahmudkm.github.io/signalbench/noise/) | Add noise to PSK and QAM, count bit errors, and compare with theory and the Shannon limit |

### Wireless

| App | What you can do |
|---|---|
| [Multipath](https://khaledmahmudkm.github.io/signalbench/multipath/) | Combine a direct signal with delayed copies and see fading |
| [OFDM](https://khaledmahmudkm.github.io/signalbench/ofdm/) | Many subcarriers, a cyclic prefix and an equalizer against echoes, as in Wi-Fi and 4G/5G |
| [Spread Spectrum](https://khaledmahmudkm.github.io/signalbench/dsss/) | Spread data with a PN code, add a jammer, and recover the bits |
| [CDMA](https://khaledmahmudkm.github.io/signalbench/cdma/) | Four users on one frequency, Walsh and random codes, and the near-far problem |
| [Frequency Hopping](https://khaledmahmudkm.github.io/signalbench/fhss/) | Hopping with a shared key against interference, jammers and listeners |
| [Link Budget](https://khaledmahmudkm.github.io/signalbench/link/) | Received power, range and bit rate of a wireless link, with a block diagram and six typical examples |
| [Polar Plots](https://khaledmahmudkm.github.io/signalbench/polar/) | Plot polar equations written in MATLAB syntax, with about 40 example shapes |
| [Antenna Patterns](https://khaledmahmudkm.github.io/signalbench/antenna/) | Shape a beam from cosine harmonics, rotate it, and measure beamwidth, lobes and directivity |

### Networking and security

| App | What you can do |
|---|---|
| [Error Detection and Correction](https://khaledmahmudkm.github.io/signalbench/errors/) | Parity, checksum, CRC and Hamming code on a frame that you can damage |
| [Hidden Data in Audio](https://khaledmahmudkm.github.io/signalbench/stego/) | Steganography: a message in the lowest bits of a sound, and how to detect it |

![Digital Modulation app](docs/digital.png)

## Lecture view

Every app has a **Lecture view** button that fills the screen with large graphs for a projector. The **Show** menu enlarges one graph; keys 1 to 9 do the same, 0 shows them all, and Esc leaves (in DTMF the number keys press the phone keypad instead). Analog Modulation, Line Coding, Digital Modulation and Spread Spectrum can also show only the waveforms or only the spectra. To open an app directly in this view, add `?view=lecture` to its address, before any `#`.

## Python and MATLAB code

Below its graphs, every app shows a program in **Python** or **MATLAB** that draws the same graphs with the current settings. Copy it, or save it as a `.py` or `.m` file, and run it on your own computer. The **Code** button on a graph shows the program for that graph alone.

**Run** runs the Python program inside the page, and **Edit** lets students change it first. This uses [Pyodide](https://pyodide.org), which is Python compiled for the browser. It is downloaded from jsDelivr on the first run (about 20 MB) and kept by the browser. Nothing is downloaded until someone presses Run, and the program and its data stay in the browser. MATLAB programs cannot run in the page.

To run the saved files:

- **Python** needs `pip install numpy matplotlib`, and Filters also needs `scipy`.
- **MATLAB** programs use no extra toolboxes, except Filters, which needs the Signal Processing Toolbox. They also run in the free [GNU Octave](https://octave.org), where Filters needs the `signal` package.

The programs are in the `code.js` file of each app.

## For teaching

- **Theory:** a short explanation of what each graph shows and why.
- **Equations:** each app lists the equations behind it, and most show the equation of the current signal as you change it.
- **Things to try:** each app has 8 to 11 short exercises. Many have a "Set this up" link that applies the settings for you.
- **Check your understanding:** each app ends with a ten-question quiz. Answers and explanations appear after the student submits.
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

Plain HTML, CSS and JavaScript, with no build step. The one library is [KaTeX](https://katex.org), which draws the equations. It is included in the repository. Python in the Code panel comes from [Pyodide](https://pyodide.org) and is loaded only when it is used.

```
index.html, app.js, style.css   home page and colours
units.js                        list of apps on the home page, in groups, and the date of the last update
assets/signal.js                FFT and spectrum functions
assets/plot.js                  graphs, hover values, and saving as PNG, SVG and CSV
assets/ui.js                    controls, saved settings and Copy link
assets/audio.js                 sound output
assets/quiz.js                  the quiz at the end of each app
assets/lecture.js               Lecture view
assets/code.js                  the Code panel
assets/python.js                runs Python in the page; the Pyodide address and version are at the top
assets/about.js                 the About dialog; the date and copyright name come from units.js
assets/math.js                  equations, written in LaTeX
assets/app.css                  layout and controls for the app pages
assets/fonts/                   the IBM Plex Sans font
assets/katex/                   the KaTeX library
sine/, combine/, fourier/ ...   one folder per app
```

To change an equation, edit the LaTeX inside any element with `class="tex"` in the app's `index.html`.

To change a quiz, edit the `quiz.js` file in the app's folder.

To add an app, copy an existing app folder, change its `index.html` and `app.js`, and add a card to one of the groups in `units.js`.

## License

© 2026 Khaled Mahmud. Released under the [MIT License](LICENSE): you may use, change and share it, as long as you keep the copyright notice.

The IBM Plex Sans font is © IBM Corp. and has its own licence, the [SIL Open Font License](assets/fonts/LICENSE.txt). KaTeX is © Khan Academy and other contributors, also under the [MIT License](assets/katex/LICENSE.txt).

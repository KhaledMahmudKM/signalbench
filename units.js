// units.js: the list of apps on the home page.
// To bring an app online: add its folder, set its "url", and set status to "online". Use "soon" for a card that is not ready.
window.SITE = {
  updated: "December 28, 2026",
  author: "Khaled Mahmud",
  units: [
    { title: "Sine Wave", status: "online", url: "sine/index.html",
      description: "Change the amplitude, frequency and phase of one sine wave and watch both views respond." },
    { title: "Combining Sine Waves", status: "online", url: "combine/index.html",
      description: "Add up to five sine waves, hear the mix, and see how sampling rate and duration shape the spectrum." },
    { title: "Fourier Analysis", status: "online", url: "fourier/index.html",
      description: "Build rectangular, triangular and sawtooth waves one harmonic at a time." },

    { title: "Sampling and Quantization", status: "online", url: "sampling/index.html",
      description: "Turn a wave into bits, change the sampling rate and bit depth, and hear what is lost." },    { title: "Audio Recorder", status: "online", url: "record/index.html",
      description: "Record from your microphone or open a file, then see it in time, in frequency, and as a spectrogram." },

    { title: "Filters", status: "online", url: "filters/index.html",
      description: "Remove low, high or middle frequencies from a test signal or your own audio, and listen." },    { title: "DTMF", status: "online", url: "dtmf/index.html",
      description: "Press a key, hear its two tones, and find both of them in the spectrum." },
    { title: "Analog Modulation", status: "online", url: "analog/index.html",
      description: "Put a tone on a carrier with AM, DSB-SC or FM, and compare the waveforms and spectra." },
    { title: "Multipath", status: "online", url: "multipath/index.html",
      description: "Combine a direct signal with delayed copies and see the result strengthen or fade." },

    { title: "Line Coding", status: "online", url: "linecode/index.html",
      description: "Send the same bits with NRZ, AMI, Manchester and more, and compare their spectra and timing." },    { title: "Digital Modulation", status: "online", url: "digital/index.html",
      description: "Send text or bits as ASK, PSK and FSK, and compare their waveforms and bandwidth." },

    { title: "Noise and Constellations", status: "online", url: "noise/index.html",
      description: "Add noise to PSK and QAM symbols, count bit errors, and see how close you are to the Shannon limit." },    { title: "Spread Spectrum", status: "online", url: "dsss/index.html",
      description: "Spread data with a PN code, add a jammer, and recover the bits." },
    { title: "Polar Plots", status: "online", url: "polar/index.html",
      description: "Type a polar equation and see its shape, from roses to antenna patterns." },
    { title: "Antenna Patterns", status: "online", url: "antenna/index.html",
      description: "Shape an antenna beam from cosine harmonics, rotate it, and measure its beamwidth and lobes." }
  ]
};

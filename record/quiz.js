// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "A sound is recorded at 48,000 samples per second. What is the highest frequency it can hold?",
    "options": [
      "48 kHz",
      "96 kHz",
      "Just under 24 kHz",
      "Just under 12 kHz"
    ],
    "answer": 2,
    "explanation": "The limit is half the sampling rate, $f_s/2 = 24$ kHz."
  },
  {
    "q": "You sing one steady note and see many lines at equal spacing. What are they?",
    "options": [
      "Harmonics of the note",
      "Echoes from the walls",
      "Errors in the FFT",
      "Several people singing at once"
    ],
    "answer": 0,
    "explanation": "A voice repeats a complex shape, so it holds the pitch frequency and its multiples. The spacing equals the pitch."
  },
  {
    "q": "You analyze a shorter part of a steady note. What happens to the lines in the spectrum?",
    "options": [
      "They move higher",
      "They get wider",
      "They split into two",
      "They get narrower"
    ],
    "answer": 1,
    "explanation": "The bin spacing is about $1/T$. Less time means less detail in frequency."
  },
  {
    "q": "The amplitude of a sound is cut in half. How does its level in dB change?",
    "options": [
      "It drops by about 3 dB",
      "It drops by about 2 dB",
      "It drops by half",
      "It drops by about 6 dB"
    ],
    "answer": 3,
    "explanation": "$20\\log_{10}(0.5) \\approx -6$ dB."
  },
  {
    "q": "A recording is clipped because it was too loud. What do you see in the spectrum?",
    "options": [
      "Extra harmonics that were not in the sound",
      "Nothing changes",
      "All high frequencies are gone",
      "A single line at 0 Hz"
    ],
    "answer": 0,
    "explanation": "Cutting off the peaks adds corners to the wave, and corners need extra high frequencies."
  },
  {
    "q": "Why does the app use a Hann window before the FFT?",
    "options": [
      "To remove background noise",
      "To raise the sampling rate",
      "To reduce spectral leakage",
      "To make the sound louder"
    ],
    "answer": 2,
    "explanation": "Fading both ends avoids the sudden start and stop that spread energy into nearby bins."
  },
  {
    "q": "You want to see the exact moment of a hand clap. Which spectrogram window is best?",
    "options": [
      "A long one",
      "The length does not matter",
      "A short one",
      "No window at all"
    ],
    "answer": 2,
    "explanation": "Short windows show timing well and frequency poorly."
  },
  {
    "q": "What can a spectrogram show that a single spectrum cannot?",
    "options": [
      "When each frequency was present",
      "Which frequencies were present",
      "The loudness of the sound",
      "The sampling rate"
    ],
    "answer": 0,
    "explanation": "A single spectrum averages over the whole part you chose."
  },
  {
    "q": "A spoken \"s\" fills a wide band without separate lines. Why?",
    "options": [
      "It is louder than other sounds",
      "It is a noise and has no pitch",
      "Its pitch is too low to see",
      "The microphone cannot record it"
    ],
    "answer": 1,
    "explanation": "Without a repeating pattern there are no harmonics."
  },
  {
    "q": "One tone is at −20 dB and another at −60 dB. How do their amplitudes compare?",
    "options": [
      "3 times",
      "40 times",
      "10,000 times",
      "100 times"
    ],
    "answer": 3,
    "explanation": "A difference of 40 dB is a factor of $10^{40/20} = 100$ in amplitude."
  }
]};

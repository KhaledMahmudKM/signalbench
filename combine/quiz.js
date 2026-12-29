// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "A 17 Hz sine wave is sampled at 20 samples per second. Where does it appear in the spectrum?",
    "options": [
      "3 Hz",
      "17 Hz",
      "10 Hz",
      "37 Hz"
    ],
    "answer": 0,
    "explanation": "It is above $f_s/2 = 10$ Hz, so it folds back to $|17 - 20| = 3$ Hz. This is aliasing."
  },
  {
    "q": "You need to separate waves of 5.0 Hz and 5.1 Hz. About how long must you record?",
    "options": [
      "0.1 s",
      "1 s",
      "5 s",
      "10 s"
    ],
    "answer": 3,
    "explanation": "The bin spacing is $1/T$. To make it 0.1 Hz, $T$ must be 10 s. A higher sampling rate would not help."
  },
  {
    "q": "Two sine waves of 3 V and 4 V have different frequencies. What is their total average power into 1 Ω?",
    "options": [
      "24.5 W",
      "12.5 W",
      "25 W",
      "7 W"
    ],
    "answer": 1,
    "explanation": "The powers add: $9/2 + 16/2 = 12.5$ W. Adding the amplitudes first gives 24.5 W, which would be right only for the same frequency and phase."
  },
  {
    "q": "A single sine wave shows up as a smeared group of lines. What is the most likely cause?",
    "options": [
      "The amplitude is too high",
      "The sampling rate is too high",
      "The recording does not hold a whole number of cycles",
      "The wave has a phase that is not zero"
    ],
    "answer": 2,
    "explanation": "This is spectral leakage. The frequency falls between two bins, so its power spreads over the bins nearby."
  },
  {
    "q": "Two 5 V waves have the same frequency, but one is shifted by 180°. What is their sum?",
    "options": [
      "A 10 V wave",
      "Zero",
      "A 5 V wave at twice the frequency",
      "A 7.1 V wave"
    ],
    "answer": 1,
    "explanation": "One wave is always the exact opposite of the other, so they cancel at every moment."
  },
  {
    "q": "Music on a CD is sampled at 44,100 samples per second. Which frequencies can it hold?",
    "options": [
      "Up to just under 22,050 Hz",
      "Up to 44,100 Hz",
      "Up to 88,200 Hz",
      "Only 44,100 Hz"
    ],
    "answer": 0,
    "explanation": "The limit is $f_s/2$. That is just above the highest frequency people can hear, about 20,000 Hz."
  },
  {
    "q": "Waves of 100 Hz and 104 Hz play together at equal strength. What do you hear?",
    "options": [
      "Two tones that take turns every quarter second",
      "A single steady tone",
      "One tone that pulses 4 times a second",
      "Silence"
    ],
    "answer": 2,
    "explanation": "The waves drift in and out of step 4 times a second. This is called beating."
  },
  {
    "q": "A recording lasts 2 s. How far apart are the lines of its spectrum?",
    "options": [
      "0.5 Hz",
      "1 Hz",
      "2 Hz",
      "4 Hz"
    ],
    "answer": 0,
    "explanation": "The spacing is $1/T = 1/2$ Hz."
  },
  {
    "q": "What does it mean that the Fourier transform is linear?",
    "options": [
      "Its graph is a straight line",
      "It works only for sine waves",
      "The strongest wave decides where the lines are",
      "The spectrum of a sum is the sum of the spectra"
    ],
    "answer": 3,
    "explanation": "This is why each wave keeps its own line, whatever else is in the signal."
  },
  {
    "q": "You raise the sampling rate but keep the recording length. What changes in the spectrum?",
    "options": [
      "The lines move closer together",
      "It covers higher frequencies",
      "The waves get stronger",
      "Nothing"
    ],
    "answer": 1,
    "explanation": "The range is $f_s/2$. The spacing depends only on the length."
  }
]};

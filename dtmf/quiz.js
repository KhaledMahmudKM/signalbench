// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "Which two frequencies does key 5 send?",
    "options": [
      "697 and 1209 Hz",
      "770 and 1336 Hz",
      "852 and 1477 Hz",
      "770 and 1209 Hz"
    ],
    "answer": 1,
    "explanation": "Key 5 is in the second row (770 Hz) and the second column (1336 Hz)."
  },
  {
    "q": "A decoder finds 852 Hz and 1477 Hz. Which key was pressed?",
    "options": [
      "6",
      "7",
      "#",
      "9"
    ],
    "answer": 3,
    "explanation": "852 Hz is the third row (7, 8, 9) and 1477 Hz is the third column (3, 6, 9, #)."
  },
  {
    "q": "Why does each key use two tones instead of one?",
    "options": [
      "It makes the sound louder",
      "Phones need one tone for each ear",
      "Speech and noise rarely contain one tone from each group",
      "The second tone is a spare that takes over if the line is noisy"
    ],
    "answer": 2,
    "explanation": "A decoder accepts a key only if it finds exactly one low tone and one high tone, so a voice seldom triggers it by accident."
  },
  {
    "q": "A tone lasts 50 ms. How far apart are the FFT bins?",
    "options": [
      "20 Hz",
      "50 Hz",
      "5 Hz",
      "10 Hz"
    ],
    "answer": 0,
    "explanation": "$\\Delta f = 1/T = 1/0.05 = 20$ Hz."
  },
  {
    "q": "With a 100 ms tone, the tallest bin for key 2 is at 700 Hz, not 697 Hz. Why?",
    "options": [
      "The sound card is out of tune",
      "The tone drifts while it plays",
      "The bins are 10 Hz apart, and 700 is the nearest one",
      "The two tones pull each other slightly away from their true values"
    ],
    "answer": 2,
    "explanation": "The FFT gives values only at multiples of 10 Hz. Zero-padding fills in the curve between them."
  },
  {
    "q": "What makes the two peaks narrower?",
    "options": [
      "A louder tone",
      "A longer tone",
      "A Hann window",
      "A higher key"
    ],
    "answer": 1,
    "explanation": "The width of a peak depends on $1/T$. A Hann window lowers the ripples but makes the peaks wider."
  }
]};

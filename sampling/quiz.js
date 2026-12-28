// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "A wave is sampled with 8 bits per sample. How many levels are there?",
    "options": [
      "8",
      "16",
      "128",
      "256"
    ],
    "answer": 3,
    "explanation": "$2^8 = 256$. Each bit doubles the number of levels."
  },
  {
    "q": "You add 2 bits per sample. What happens to the signal-to-noise ratio?",
    "options": [
      "It rises by about 2 dB",
      "It rises by about 12 dB",
      "It doubles in dB",
      "It does not change"
    ],
    "answer": 1,
    "explanation": "Each bit adds about 6 dB, because it halves the step size."
  },
  {
    "q": "Telephone speech uses 8000 samples per second and 8 bits per sample. What is the bit rate?",
    "options": [
      "64 kbps",
      "16 kbps",
      "8 kbps",
      "1 Mbps"
    ],
    "answer": 0,
    "explanation": "$R_b = b f_s = 8 \\times 8000 = 64{,}000$ bit/s."
  },
  {
    "q": "A 5 kHz tone is sampled at 8 kHz. What do you hear?",
    "options": [
      "5 kHz",
      "Nothing",
      "3 kHz",
      "13 kHz"
    ],
    "answer": 2,
    "explanation": "5 kHz is above half the sampling rate, so it folds back to $|5 - 8| = 3$ kHz."
  },
  {
    "q": "How do real systems prevent aliasing?",
    "options": [
      "They use more bits per sample",
      "They remove high frequencies before sampling",
      "They make the signal louder",
      "They filter the output after playback"
    ],
    "answer": 1,
    "explanation": "This is an anti-aliasing filter. Once a tone has folded back, it cannot be told apart from a real one."
  },
  {
    "q": "Why does a quiet sound suffer more from quantization?",
    "options": [
      "Quiet sounds have a higher frequency",
      "The sampling rate drops for quiet sounds",
      "It uses fewer levels, but the error stays the same size",
      "Quiet sounds need fewer samples"
    ],
    "answer": 2,
    "explanation": "The error is always up to $\\Delta/2$. A quiet signal is closer to that size, so the ratio is worse."
  }
]};

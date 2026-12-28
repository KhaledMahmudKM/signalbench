// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "An AM signal has a carrier of 4 V and a message of 1 V. What is the modulation index?",
    "options": [
      "400%",
      "50%",
      "20%",
      "25%"
    ],
    "answer": 3,
    "explanation": "$\\mu = A_m/A_c = 1/4 = 25\\%$."
  },
  {
    "q": "A 5 kHz tone modulates a 100 kHz carrier with AM. Which frequencies are in the spectrum?",
    "options": [
      "95, 100 and 105 kHz",
      "5 and 100 kHz",
      "95 and 105 kHz",
      "100 and 105 kHz"
    ],
    "answer": 0,
    "explanation": "AM keeps the carrier at $f_c$ and adds sidebands at $f_c \\pm f_m$. The message itself no longer appears at 5 kHz."
  },
  {
    "q": "In AM with a 100% index and a single tone, how much of the power is in the sidebands?",
    "options": [
      "All of it",
      "Half",
      "One third",
      "One tenth"
    ],
    "answer": 2,
    "explanation": "$\\eta = \\mu^2/(2 + \\mu^2) = 1/3$. The other two thirds sit in the carrier, which holds no information."
  },
  {
    "q": "DSB-SC spends no power on the carrier. What is the price?",
    "options": [
      "It needs twice the bandwidth of AM",
      "The receiver must recreate the carrier",
      "It can carry only one tone",
      "The message must be louder than the carrier"
    ],
    "answer": 1,
    "explanation": "The envelope no longer follows the message, so a simple envelope detector does not work. The bandwidth is the same as in AM."
  },
  {
    "q": "FM radio uses a peak deviation of 75 kHz and messages up to 15 kHz. What bandwidth does Carson's rule give?",
    "options": [
      "150 kHz",
      "90 kHz",
      "30 kHz",
      "180 kHz"
    ],
    "answer": 3,
    "explanation": "$B \\approx 2(\\Delta f + f_m) = 2(75 + 15) = 180$ kHz."
  },
  {
    "q": "In FM, what does the message change?",
    "options": [
      "The height of the carrier",
      "The frequency of the carrier",
      "Both height and frequency",
      "Only the number of sidebands"
    ],
    "answer": 1,
    "explanation": "The height stays constant. This helps against noise, which mostly disturbs the height of a signal."
  }
]};

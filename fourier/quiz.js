// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "Which harmonics does this rectangular wave contain?",
    "options": [
      "All of them",
      "Only even ones",
      "Only the first",
      "Only odd ones"
    ],
    "answer": 3,
    "explanation": "Its high and low parts have equal length, so every even coefficient is zero. The odd ones are $2/(\\pi n)$."
  },
  {
    "q": "You keep adding harmonics to a rectangular wave. What happens to the overshoot at the jumps?",
    "options": [
      "It disappears after about 50 harmonics",
      "It gets narrower, but its height stays about 9% of the jump",
      "It gets wider and lower",
      "It grows without limit"
    ],
    "answer": 1,
    "explanation": "This is the Gibbs phenomenon. The overshoot squeezes up against the jump but does not get lower."
  },
  {
    "q": "In a triangular wave, how strong is the third harmonic compared with the first?",
    "options": [
      "1/9",
      "1/3",
      "1/2",
      "It is zero"
    ],
    "answer": 0,
    "explanation": "Triangular coefficients fall as $1/n^2$, so the third is $1/3^2 = 1/9$ of the first."
  },
  {
    "q": "A rectangular wave switches between 0 V and 1 V, with equal time at each. What is its DC level?",
    "options": [
      "0 V",
      "1 V",
      "0.5 V",
      "0.707 V"
    ],
    "answer": 2,
    "explanation": "The DC level is the average, $a_0 = 0.5$ V. It is the line at 0 Hz in the spectrum."
  },
  {
    "q": "A 1 kHz rectangular wave goes through a channel that passes only frequencies below 4 kHz. Which harmonics come out?",
    "options": [
      "1, 2 and 3 kHz",
      "1 and 3 kHz",
      "Only 1 kHz",
      "3 and 5 kHz"
    ],
    "answer": 1,
    "explanation": "The wave has components at 1, 3, 5, 7 kHz and so on. Only 1 and 3 kHz fit, so the edges come out rounded."
  },
  {
    "q": "Why does the triangular wave need fewer harmonics than the rectangular wave?",
    "options": [
      "It has a lower frequency",
      "It has less power",
      "It has no DC level",
      "It has no sudden jumps"
    ],
    "answer": 3,
    "explanation": "Sudden jumps need strong high frequencies. The triangular wave has corners but no jumps, so its harmonics fade faster."
  },
  {
    "q": "A rectangular wave repeats 200 times a second. Where is its third harmonic?",
    "options": [
      "203 Hz",
      "400 Hz",
      "600 Hz",
      "66.7 Hz"
    ],
    "answer": 2,
    "explanation": "$3 \\times 200 = 600$ Hz."
  },
  {
    "q": "Why does a sawtooth wave have even harmonics too?",
    "options": [
      "Its half cycles are not mirror images",
      "It has a DC level",
      "It is louder",
      "It has no sudden jump, so it needs more of them"
    ],
    "answer": 0,
    "explanation": "Only waves with that symmetry are limited to odd harmonics."
  },
  {
    "q": "What gives a digital pulse its sharp edges?",
    "options": [
      "The DC level",
      "The first harmonic",
      "A high amplitude",
      "The high harmonics"
    ],
    "answer": 3,
    "explanation": "This is why a channel with little bandwidth makes the edges round."
  },
  {
    "q": "A violin and a flute play the same note. Why do they sound different?",
    "options": [
      "Their first harmonics differ in frequency",
      "Their harmonics have different strengths",
      "One of them has no harmonics",
      "They have different DC levels"
    ],
    "answer": 1,
    "explanation": "The same frequencies in a different mix give a different sound."
  }
]};

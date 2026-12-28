// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "What does a low-pass filter with a 1 kHz cut-off do?",
    "options": [
      "It removes everything below 1 kHz",
      "It keeps frequencies below about 1 kHz",
      "It keeps only 1 kHz",
      "It moves all frequencies down by 1 kHz"
    ],
    "answer": 1,
    "explanation": "Low frequencies pass, and high ones are weakened more and more above the cut-off."
  },
  {
    "q": "How strong is the power at the cut-off frequency?",
    "options": [
      "Zero",
      "A quarter",
      "About 71%",
      "Half"
    ],
    "answer": 3,
    "explanation": "The gain is $-3$ dB there. The amplitude is about 71%, and squared that gives half of the power."
  },
  {
    "q": "A 4th-order low-pass filter has a 100 Hz cut-off. How much weaker is a 1000 Hz tone?",
    "options": [
      "80 dB",
      "40 dB",
      "20 dB",
      "4 dB"
    ],
    "answer": 0,
    "explanation": "1000 Hz is one decade above the cut-off, and the roll-off is $20 \\times 4 = 80$ dB per decade."
  },
  {
    "q": "Your recording has a 60 Hz hum, but you want to keep the bass around it. Which filter is best?",
    "options": [
      "A low-pass at 60 Hz",
      "A high-pass at 500 Hz",
      "A narrow band-stop around 60 Hz",
      "A band-pass around 60 Hz"
    ],
    "answer": 2,
    "explanation": "A notch removes only a small range and leaves the rest of the sound alone."
  },
  {
    "q": "A 1 kHz square wave goes through a low-pass filter with a sharp cut-off at 2 kHz. What comes out?",
    "options": [
      "A smaller square wave",
      "Nearly a 1 kHz sine wave",
      "A 2 kHz sine wave",
      "Nothing"
    ],
    "answer": 1,
    "explanation": "The square wave holds 1, 3, 5 kHz and so on. Only the 1 kHz part is below the cut-off."
  },
  {
    "q": "Can a filter like these add a frequency that was not in the input?",
    "options": [
      "Yes, at the cut-off frequency",
      "Yes, if the order is high",
      "Only when it rings",
      "No, it only makes each frequency weaker or leaves it"
    ],
    "answer": 3,
    "explanation": "It is a linear filter: every frequency comes out at the same place, only scaled and delayed. Ringing is made of frequencies that were already in the edge."
  }
]};

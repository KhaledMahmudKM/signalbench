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
  },
  {
    "q": "A tone enters at −10 dB, and the filter has a gain of −30 dB at its frequency. At what level does it come out?",
    "options": [
      "−20 dB",
      "−40 dB",
      "300 dB",
      "−30 dB"
    ],
    "answer": 1,
    "explanation": "Multiplying by a gain means adding in dB."
  },
  {
    "q": "What do you gain and lose with a higher filter order?",
    "options": [
      "A steeper slope, but more delay and ringing",
      "A flatter slope, but less delay and ringing",
      "More pass bands",
      "A louder output"
    ],
    "answer": 0,
    "explanation": "A sharper filter needs to look at a longer stretch of the signal."
  },
  {
    "q": "Which filter lets a radio keep one station and reject those on both sides?",
    "options": [
      "Low-pass",
      "High-pass",
      "Band-stop",
      "Band-pass"
    ],
    "answer": 3,
    "explanation": "It passes a band and weakens everything below and above it."
  },
  {
    "q": "Why is a low-pass filter placed in front of an analog-to-digital converter?",
    "options": [
      "To make the signal louder",
      "To remove the DC level",
      "To prevent aliasing",
      "To lower the number of bits"
    ],
    "answer": 2,
    "explanation": "It removes everything above $f_s/2$ before sampling."
  }
]};

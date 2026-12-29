// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "What is 100 mW in dBm?",
    "options": [
      "10 dBm",
      "100 dBm",
      "20 dBm",
      "2 dBm"
    ],
    "answer": 2,
    "explanation": "$10\\log_{10}(100) = 20$ dBm."
  },
  {
    "q": "In free space, how much weaker is the signal at 10 times the distance?",
    "options": [
      "20 dB",
      "10 dB",
      "6 dB",
      "40 dB"
    ],
    "answer": 0,
    "explanation": "The loss grows with $20\\log_{10} d$, so a factor of 10 costs 20 dB."
  },
  {
    "q": "A transmitter sends 20 dBm. Both antennas have 5 dBi of gain, and the losses add up to 90 dB. What is the received power?",
    "options": [
      "−120 dBm",
      "−70 dBm",
      "−80 dBm",
      "−60 dBm"
    ],
    "answer": 3,
    "explanation": "$20 + 5 + 5 - 90 = -60$ dBm."
  },
  {
    "q": "You use four times the bandwidth. What happens to the noise floor?",
    "options": [
      "It falls by 6 dB",
      "It rises by 6 dB",
      "It rises by 4 dB",
      "It stays the same"
    ],
    "answer": 1,
    "explanation": "$10\\log_{10} 4 \\approx 6$ dB. A wider receiver lets in more noise."
  },
  {
    "q": "Why does a TV satellite need a dish at your home?",
    "options": [
      "It gathers more power and points in one direction",
      "It lowers the frequency",
      "It adds energy to the signal",
      "It removes the free-space loss"
    ],
    "answer": 0,
    "explanation": "An antenna does not create power. A dish collects the signal over a larger area and ignores other directions."
  },
  {
    "q": "A network leaks only −85 dBm outside the building. Is it safe from an attacker across the street?",
    "options": [
      "Yes, that is too weak to receive",
      "Yes, below 0 dBm there is no signal",
      "No, but only if the attacker is inside",
      "No, a high-gain antenna can still receive it"
    ],
    "answer": 3,
    "explanation": "A dish with 25 dBi would raise it to −60 dBm, an ordinary level. Low power is not a substitute for encryption."
  },
  {
    "q": "Why does a signal get weaker with distance even in empty space?",
    "options": [
      "The gas between the stars absorbs most of it",
      "The frequency falls",
      "Its power spreads over a growing sphere",
      "The antenna gets weaker"
    ],
    "answer": 2,
    "explanation": "The area of the sphere grows with $d^2$."
  },
  {
    "q": "An amplifier adds 3 dB. What does it do to the power, about?",
    "options": [
      "It doubles it",
      "It adds 3 W",
      "It triples it",
      "It adds 3 mW"
    ],
    "answer": 0,
    "explanation": "$10^{3/10} \\approx 2$."
  },
  {
    "q": "What does an antenna gain of 10 dBi mean?",
    "options": [
      "The antenna uses 10 W",
      "It adds ten times the energy to the signal",
      "It works at 10 GHz",
      "It is 10 times stronger in its best direction"
    ],
    "answer": 3,
    "explanation": "The power is taken from the other directions."
  },
  {
    "q": "Why do engineers leave a link margin of 10 dB or more?",
    "options": [
      "To use the full bandwidth that was paid for",
      "Rain, people and fading weaken the signal",
      "The law requires it",
      "To make the noise weaker"
    ],
    "answer": 1,
    "explanation": "Without a margin the link would fail at the first small change."
  }
]};

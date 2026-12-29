// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "What does each cloud of points in the constellation show?",
    "options": [
      "The same symbol, moved by different amounts of noise",
      "Different bit rates",
      "Echoes of one symbol",
      "The frequency of the carrier"
    ],
    "answer": 0,
    "explanation": "Without noise, every received symbol would land exactly on its point."
  },
  {
    "q": "Why does 64-QAM need a better signal than QPSK?",
    "options": [
      "It uses a higher carrier frequency",
      "It sends symbols faster",
      "Its points are closer together",
      "It has no phase information"
    ],
    "answer": 2,
    "explanation": "With the same average energy, 64 points must fit where 4 were, so less noise is enough to cause an error."
  },
  {
    "q": "At the same Eb/N0, how do BPSK and QPSK compare in bit error rate?",
    "options": [
      "QPSK has twice as many",
      "They are the same",
      "BPSK has twice as many",
      "QPSK has four times as many"
    ],
    "answer": 1,
    "explanation": "QPSK is like two separate BPSK signals, one on I and one on Q."
  },
  {
    "q": "A channel has a signal-to-noise ratio of 15 (not in dB). What is the Shannon limit in bit/s per Hz?",
    "options": [
      "15",
      "7.5",
      "16",
      "4"
    ],
    "answer": 3,
    "explanation": "$\\log_2(1 + 15) = \\log_2 16 = 4$."
  },
  {
    "q": "A Wi-Fi device moves away from the router, and the signal gets weaker. What does it do to keep the link reliable?",
    "options": [
      "It changes to a modulation with fewer points",
      "It changes to a modulation with more points",
      "It stops using Gray coding",
      "It lowers the noise"
    ],
    "answer": 0,
    "explanation": "Fewer points are farther apart and survive more noise. The price is a lower speed."
  },
  {
    "q": "A system sends faster than the Shannon limit allows. What can fix the errors?",
    "options": [
      "A stronger error-correcting code",
      "A faster processor",
      "Nothing, unless the rate, power or bandwidth changes",
      "More Gray coding"
    ],
    "answer": 2,
    "explanation": "The limit holds for every possible code. You must slow down, raise the power or use more bandwidth."
  },
  {
    "q": "In a constellation, what does the distance of a point from the center show?",
    "options": [
      "Its frequency",
      "Its amplitude",
      "Its phase",
      "Its error rate"
    ],
    "answer": 1,
    "explanation": "The angle shows the phase."
  },
  {
    "q": "The bits next to each other in the constellation differ in only one place. Why?",
    "options": [
      "It saves power",
      "It makes the points equal in strength",
      "It lets the points move apart",
      "A likely mistake then costs only one bit"
    ],
    "answer": 3,
    "explanation": "Noise usually moves a point to a neighbor. This is called Gray coding."
  },
  {
    "q": "What is the difference between $E_s/N_0$ and $E_b/N_0$ for 16-QAM?",
    "options": [
      "They are equal",
      "16 dB",
      "6 dB",
      "4 dB"
    ],
    "answer": 2,
    "explanation": "Each symbol holds 4 bits, and $10\\log_{10} 4 \\approx 6$ dB."
  },
  {
    "q": "How do modern systems get close to the Shannon limit?",
    "options": [
      "With strong error-correcting codes",
      "By sending every single bit twice",
      "With more transmit power only",
      "By using BPSK everywhere"
    ],
    "answer": 0,
    "explanation": "Codes such as LDPC in Wi-Fi and 5G come within about 1 dB of it."
  }
]};

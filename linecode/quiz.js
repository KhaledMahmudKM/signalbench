// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "Which code always has a change in the middle of every bit?",
    "options": [
      "Polar NRZ-L",
      "Bipolar AMI",
      "Manchester",
      "NRZI"
    ],
    "answer": 2,
    "explanation": "The receiver uses this change to keep its clock in step with the sender."
  },
  {
    "q": "Why is a DC level a problem on many links?",
    "options": [
      "Transformers do not pass it",
      "It makes the bits longer",
      "It needs a second cable",
      "It turns 0s into 1s"
    ],
    "answer": 0,
    "explanation": "Many links use transformers to protect the equipment. They block 0 Hz, so a code with a DC level gets distorted."
  },
  {
    "q": "What is the price of Manchester coding compared with NRZ?",
    "options": [
      "It cannot send long runs of 0s",
      "It needs three voltage levels",
      "It has a large DC level",
      "It needs about twice the bandwidth"
    ],
    "answer": 3,
    "explanation": "It can change twice per bit, so its spectrum reaches twice as far."
  },
  {
    "q": "AMI sends 1, 0, 1, 1. Which voltages are used?",
    "options": [
      "+V, 0, +V, +V",
      "+V, 0, −V, +V",
      "+V, −V, +V, +V",
      "0, +V, 0, 0"
    ],
    "answer": 1,
    "explanation": "A 0 is no voltage, and each new 1 has the opposite sign of the last 1."
  },
  {
    "q": "In NRZI the wires are swapped, so every voltage is inverted. What happens to the data?",
    "options": [
      "It is still read correctly",
      "Every bit is inverted",
      "Only the 1s are lost",
      "The clock is lost"
    ],
    "answer": 0,
    "explanation": "NRZI reads changes, not levels, and a change is still a change after swapping. Only the very first bit may be uncertain."
  },
  {
    "q": "What does B8ZS do with eight 0s in a row?",
    "options": [
      "It skips them",
      "It sends them as eight 1s",
      "It replaces them with a pattern that breaks the AMI rule",
      "It lowers the bit rate"
    ],
    "answer": 2,
    "explanation": "The two rule violations tell the receiver that this is a replacement. The pulses keep the clocks in step without raising the bit rate."
  }
]};

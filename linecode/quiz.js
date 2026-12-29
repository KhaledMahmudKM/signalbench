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
  },
  {
    "q": "Why must a line code have changes often enough?",
    "options": [
      "To save power",
      "To keep the receiver's clock in step",
      "To make the data harder to read",
      "To lower the bandwidth"
    ],
    "answer": 1,
    "explanation": "Without changes, the receiver slowly drifts and counts the wrong number of bits."
  },
  {
    "q": "Fast Ethernet uses MLT-3 instead of NRZ. What does it gain?",
    "options": [
      "Its power lies at lower frequencies",
      "It needs no clock",
      "It sends two bits with every change",
      "It uses only two levels"
    ],
    "answer": 0,
    "explanation": "Its pattern repeats at most once every four bits, so the cable has to carry lower frequencies."
  },
  {
    "q": "An AMI receiver sees two positive pulses in a row. What does it conclude?",
    "options": [
      "Two 1s were sent",
      "The two wires of the cable are swapped",
      "The clock is lost",
      "An error, or a special pattern"
    ],
    "answer": 3,
    "explanation": "Pulses normally alternate. B8ZS and HDB3 break the rule on purpose."
  },
  {
    "q": "Manchester runs at 10 Mbit/s. Where does its spectrum first reach zero?",
    "options": [
      "5 MHz",
      "10 MHz",
      "20 MHz",
      "40 MHz"
    ],
    "answer": 2,
    "explanation": "At twice the bit rate, while NRZ reaches zero at the bit rate."
  }
]};

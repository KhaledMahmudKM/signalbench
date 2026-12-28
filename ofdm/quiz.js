// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "Why can OFDM subcarriers overlap without disturbing each other?",
    "options": [
      "Each one is zero where another one is measured",
      "They use different voltages",
      "They are sent at different times",
      "A filter separates them first"
    ],
    "answer": 0,
    "explanation": "With a spacing of $1/T$, every subcarrier crosses zero at the peaks of all the others."
  },
  {
    "q": "The subcarrier spacing is 15 kHz, as in 4G. How long is the useful part of a symbol?",
    "options": [
      "15 µs",
      "1 ms",
      "66.7 µs",
      "3.2 µs"
    ],
    "answer": 2,
    "explanation": "$T = 1/\\Delta f = 1/15000 = 66.7$ µs."
  },
  {
    "q": "What is the cyclic prefix?",
    "options": [
      "A code that corrects bit errors",
      "A copy of the end of the symbol, placed in front",
      "A silent gap between symbols",
      "A list of the subcarriers"
    ],
    "answer": 1,
    "explanation": "Because it is a copy, a late echo still delivers a complete symbol to the receiver."
  },
  {
    "q": "An echo arrives 6 µs late. Which cyclic prefix is long enough?",
    "options": [
      "1 µs",
      "3 µs",
      "5 µs",
      "8 µs"
    ],
    "answer": 3,
    "explanation": "The prefix must be at least as long as the delay of the echo."
  },
  {
    "q": "What is the price of a longer cyclic prefix?",
    "options": [
      "A wider bandwidth",
      "More noise",
      "A lower bit rate",
      "A weaker carrier"
    ],
    "answer": 2,
    "explanation": "The prefix takes time but carries no new data."
  },
  {
    "q": "Why does an echo hurt one fast carrier more than many slow subcarriers?",
    "options": [
      "Fast symbols are so short that the echo covers many of them",
      "Slow subcarriers use more power",
      "Echoes only exist at high frequencies",
      "A fast carrier has no phase"
    ],
    "answer": 0,
    "explanation": "With slow symbols, the same delay is only a small part of one symbol, and the prefix can absorb it."
  }
]};

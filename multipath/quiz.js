// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "Two paths of equal strength arrive 180° apart. What does the receiver get?",
    "options": [
      "Almost nothing",
      "Twice the amplitude",
      "The same as one path",
      "A signal at twice the frequency"
    ],
    "answer": 0,
    "explanation": "One wave is the opposite of the other, so they cancel. This is a deep fade."
  },
  {
    "q": "Two paths of equal strength arrive exactly in step. How does the power compare with one path alone?",
    "options": [
      "The same",
      "Twice as much",
      "Four times as much",
      "Eight times as much"
    ],
    "answer": 2,
    "explanation": "The amplitude doubles, and power depends on amplitude squared, so it is four times as much."
  },
  {
    "q": "What does multipath do to the spectrum of a single sine wave?",
    "options": [
      "It adds a new line for each path",
      "It changes the height of the line",
      "It moves the line to a lower frequency",
      "It turns the line into noise"
    ],
    "answer": 1,
    "explanation": "Delaying a sine wave does not change its frequency. The copies add up to one wave with the same frequency and a different height."
  },
  {
    "q": "The wavelength is 12 cm. Which extra path length puts a reflection 180° out of step?",
    "options": [
      "12 cm",
      "24 cm",
      "3 cm",
      "6 cm"
    ],
    "answer": 3,
    "explanation": "180° is half a cycle, which is half a wavelength. Wi-Fi at 2.4 GHz has a wavelength of about 12 cm."
  },
  {
    "q": "Paths of 10 V and 10 V arrive 90° apart. What is the combined amplitude?",
    "options": [
      "About 14.1 V",
      "20 V",
      "10 V",
      "0 V"
    ],
    "answer": 0,
    "explanation": "At $90^\\circ$ they add like the sides of a right triangle: $\\sqrt{10^2 + 10^2} \\approx 14.1$ V."
  },
  {
    "q": "Why can moving a phone by a few centimetres change its signal so much?",
    "options": [
      "The phone's antenna needs time to warm up",
      "The transmitter lowers its power",
      "The path lengths and phases change",
      "The frequency drops as you move away"
    ],
    "answer": 2,
    "explanation": "A few centimetres is a large part of a wavelength, enough to turn a strong spot into a fade."
  }
]};

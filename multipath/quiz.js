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
  },
  {
    "q": "A direct path of 10 V meets a 4 V reflection at 180°. What is left?",
    "options": [
      "14 V",
      "6 V",
      "Nothing",
      "4 V"
    ],
    "answer": 1,
    "explanation": "The arrows point in opposite directions: $10 - 4 = 6$ V."
  },
  {
    "q": "An echo hits some frequencies of a wide signal but not others. What is this called?",
    "options": [
      "Aliasing",
      "Frequency-dependent leakage",
      "Quantization",
      "Frequency-selective fading"
    ],
    "answer": 3,
    "explanation": "The same delay is a different phase shift at each frequency."
  },
  {
    "q": "At 2.4 GHz the wavelength is 12.5 cm. How far apart should two antennas be, about, to avoid fading at the same time?",
    "options": [
      "Half a wavelength or more, about 6 cm",
      "1 mm",
      "Exactly one full meter, never closer",
      "It makes no difference"
    ],
    "answer": 0,
    "explanation": "At that distance the paths add differently. This is one reason why routers have several antennas."
  },
  {
    "q": "Why do the paths of a fixed sine wave add up to another sine wave of the same frequency?",
    "options": [
      "The reflections are much too weak to change it",
      "The receiver filters them",
      "Shifting and adding do not change the frequency",
      "The paths have equal lengths"
    ],
    "answer": 2,
    "explanation": "Only amplitude and phase change."
  }
]};

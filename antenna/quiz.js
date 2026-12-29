// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "Only $a_0$ is not zero. What does the pattern look like?",
    "options": [
      "A circle",
      "A figure of eight",
      "A narrow beam",
      "A cardioid"
    ],
    "answer": 0,
    "explanation": "$E(\\theta) = a_0$ has the same strength in every direction, so the antenna is omnidirectional."
  },
  {
    "q": "A pattern is $E(\\theta) = 1 + \\cos\\theta$. In which direction is there no signal?",
    "options": [
      "0°",
      "45°",
      "90°",
      "180°"
    ],
    "answer": 3,
    "explanation": "$\\cos 180^\\circ = -1$, so $E = 1 - 1 = 0$. This cardioid ignores whatever is behind it."
  },
  {
    "q": "Why does a narrow beam need high harmonics?",
    "options": [
      "High harmonics carry more power",
      "A narrow beam changes quickly with angle",
      "High harmonics cancel the noise",
      "Low harmonics can only point backwards"
    ],
    "answer": 1,
    "explanation": "It is the same as in time signals: a short pulse needs high frequencies, and a narrow beam needs high harmonics of the angle."
  },
  {
    "q": "At the edge of the half-power beamwidth, how strong is the field compared with its peak?",
    "options": [
      "50%",
      "25%",
      "About 71%",
      "About 90%"
    ],
    "answer": 2,
    "explanation": "Power depends on the field squared, and $0.707^2 \\approx 0.5$. This is the $-3$ dB point."
  },
  {
    "q": "A side lobe is at $-20$ dB. How does its power compare with the main beam?",
    "options": [
      "1/100",
      "1/10",
      "1/20",
      "1/2"
    ],
    "answer": 0,
    "explanation": "$10^{-20/10} = 1/100$. The field strength there is $1/10$ of the peak."
  },
  {
    "q": "You rotate the pattern by 40°. What else changes?",
    "options": [
      "The beamwidth",
      "The directivity",
      "The side lobe level",
      "Nothing, only the direction"
    ],
    "answer": 3,
    "explanation": "Rotation adds the same angle to every part of the pattern, so its shape and all measurements of the shape stay the same."
  },
  {
    "q": "You lower the higher harmonics smoothly instead of cutting them off. What happens?",
    "options": [
      "Lower side lobes, but a wider beam",
      "A narrower beam and higher side lobes",
      "The beam turns",
      "Nothing"
    ],
    "answer": 0,
    "explanation": "This tapering is also used in real antenna arrays."
  },
  {
    "q": "Why are side lobes a security concern?",
    "options": [
      "They use another frequency that nobody checks",
      "They encrypt the signal",
      "They send the signal where you did not intend",
      "They stop the main beam"
    ],
    "answer": 2,
    "explanation": "Someone beside or behind the antenna may still receive enough."
  },
  {
    "q": "An antenna is used to receive instead of send. How does its pattern change?",
    "options": [
      "It becomes a circle",
      "It stays the same",
      "It is turned by 180°",
      "The side lobes disappear"
    ],
    "answer": 1,
    "explanation": "Antennas work the same way in both directions. This is called reciprocity."
  },
  {
    "q": "A network camera must reach one far access point. Which pattern is best?",
    "options": [
      "The same in all directions",
      "Two equal beams",
      "A wide beam upwards",
      "One narrow beam towards it"
    ],
    "answer": 3,
    "explanation": "It puts the power where it is needed and collects less interference."
  }
]};

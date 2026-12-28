// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "How many petals does r = cos(4*t) have?",
    "options": [
      "4",
      "2",
      "8",
      "16"
    ],
    "answer": 2,
    "explanation": "For $r = \\cos(kt)$ with an even $k$, there are $2k$ petals. With an odd $k$, there are only $k$."
  },
  {
    "q": "How is a point with a negative r drawn?",
    "options": [
      "It is left out",
      "On the opposite side of the center",
      "At the center",
      "At the same place as a positive r"
    ],
    "answer": 1,
    "explanation": "A point at angle $t$ with a negative $r$ is the same as a positive $r$ at $t + 180^\\circ$."
  },
  {
    "q": "For r = 1 + cos(t), what is r at 180°?",
    "options": [
      "0",
      "1",
      "2",
      "-1"
    ],
    "answer": 0,
    "explanation": "$\\cos 180^\\circ = -1$, so $r = 1 - 1 = 0$. The cardioid touches the center there."
  },
  {
    "q": "What do you see in r = 1 + 2*cos(t) that is missing in r = 1 + cos(t)?",
    "options": [
      "A second center",
      "Four petals",
      "A straight edge",
      "An inner loop"
    ],
    "answer": 3,
    "explanation": "When $2\\cos t$ is below $-1$, $r$ turns negative and draws a small loop inside the curve."
  },
  {
    "q": "In MATLAB, why do these equations use `.*` instead of `*` between two functions of t?",
    "options": [
      "It rounds the result",
      "It multiplies the two lists value by value",
      "It makes the plot faster",
      "It converts degrees to radians"
    ],
    "answer": 1,
    "explanation": "In MATLAB, t is a list of angles, and `*` alone means matrix multiplication. This app works on one angle at a time, so both forms work."
  },
  {
    "q": "In which direction does a half-wave dipole antenna send almost nothing?",
    "options": [
      "At right angles to it",
      "At 45° to it",
      "Along its own axis",
      "It sends equally in all directions"
    ],
    "answer": 2,
    "explanation": "In its pattern, $r$ is zero at $t = 0^\\circ$ and $180^\\circ$, which is the line of the wire."
  }
]};

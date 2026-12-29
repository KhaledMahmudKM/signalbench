// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "A sine wave has an amplitude of 10 V. What is its average power into 1 Ω?",
    "options": [
      "100 W",
      "50 W",
      "25 W",
      "10 W"
    ],
    "answer": 1,
    "explanation": "$P = A^2/2 = 100/2 = 50$ W. A sine wave is at its peak only for a moment, so its average is half of $A^2$."
  },
  {
    "q": "What is the period of a 50 Hz sine wave?",
    "options": [
      "2 ms",
      "50 ms",
      "20 ms",
      "200 ms"
    ],
    "answer": 2,
    "explanation": "$T = 1/f = 1/50 = 0.02$ s, which is 20 ms."
  },
  {
    "q": "A 4 V sine wave is shown on a two-sided power spectrum. How tall is each line?",
    "options": [
      "4 W",
      "8 W",
      "16 W",
      "2 W"
    ],
    "answer": 0,
    "explanation": "Each line carries $A^2/4 = 16/4 = 4$ W. The two lines add up to 8 W, which is $A^2/2$."
  },
  {
    "q": "The phase of a 1 Hz sine wave goes from 0° to 90°. What happens to the wave?",
    "options": [
      "It becomes 90 ms longer",
      "It moves 250 ms later",
      "Its frequency rises by 90 Hz",
      "It moves 250 ms earlier"
    ],
    "answer": 3,
    "explanation": "90° is a quarter of a cycle, and a cycle lasts 1000 ms. A positive phase makes every point of the wave arrive earlier."
  },
  {
    "q": "Why does the amplitude spectrum stay the same when you change the phase?",
    "options": [
      "The phase is too small to be seen",
      "It shows the strength of each frequency, not its timing",
      "The FFT works only when the phase is zero",
      "Phase affects only the power spectrum"
    ],
    "answer": 1,
    "explanation": "The FFT does find the phase, but this graph shows only the size of each component."
  },
  {
    "q": "Why is sampling at exactly twice the frequency not enough?",
    "options": [
      "The computer runs out of memory",
      "The spectrum then becomes two-sided",
      "The samples may all land on zero crossings",
      "The period becomes shorter than one sample"
    ],
    "answer": 2,
    "explanation": "With exactly two samples per cycle, the result depends on the phase. The rule is $f_s > 2f$, not $f_s = 2f$."
  },
  {
    "q": "Why does a sine wave show two lines in the two-sided spectrum?",
    "options": [
      "The FFT cannot tell a wave from its mirror image",
      "It is the sum of two arrows that turn in opposite directions",
      "It holds two different tones",
      "One line is the signal and the other is the noise around it"
    ],
    "answer": 1,
    "explanation": "Each arrow is one line, at $+f$ and at $-f$. Together they give a real signal."
  },
  {
    "q": "You double the amplitude of a sine wave. What happens to its power?",
    "options": [
      "It stays the same",
      "It doubles",
      "It becomes four times as large",
      "It becomes eight times as large"
    ],
    "answer": 2,
    "explanation": "Power goes with the square of the amplitude: $P = A^2/2$."
  },
  {
    "q": "Mains voltage of 120 V RMS is a sine wave. What is its amplitude, about?",
    "options": [
      "170 V",
      "120 V",
      "85 V",
      "240 V"
    ],
    "answer": 0,
    "explanation": "$A = \\sqrt{2} \\cdot 120 \\approx 170$ V."
  },
  {
    "q": "Two 100 Hz waves have a phase difference of 180°. How far apart are they in time?",
    "options": [
      "10 ms",
      "1.8 ms",
      "2.5 ms",
      "5 ms"
    ],
    "answer": 3,
    "explanation": "180° is half a cycle, and one cycle of 100 Hz lasts 10 ms."
  }
]};

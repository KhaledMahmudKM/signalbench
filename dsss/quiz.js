// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "Data at 1000 bit/s is spread with an 8-chip code. What is the chip rate?",
    "options": [
      "125 chip/s",
      "1008 chip/s",
      "8000 chip/s",
      "64,000 chip/s"
    ],
    "answer": 2,
    "explanation": "$R_c = N R_b = 8 \\times 1000 = 8000$ chip/s."
  },
  {
    "q": "What is the processing gain of a 16-chip code?",
    "options": [
      "About 12 dB",
      "About 16 dB",
      "About 6 dB",
      "About 32 dB"
    ],
    "answer": 0,
    "explanation": "$10\\log_{10} 16 \\approx 12$ dB. Doubling the code length adds 3 dB."
  },
  {
    "q": "A receiver uses a different code from the sender. What does it see?",
    "options": [
      "The data, but upside down",
      "The data at a lower speed, with every second bit missing",
      "The PN code of the sender",
      "Something like noise, with bit averages near zero"
    ],
    "answer": 3,
    "explanation": "Only the matching code turns the chips back into steady bits. This also lets several users share the same band."
  },
  {
    "q": "What happens to a narrow jammer when the receiver despreads the signal?",
    "options": [
      "It is removed completely",
      "It is spread over a wide band",
      "It gets stronger",
      "It moves to 0 Hz"
    ],
    "answer": 1,
    "explanation": "The signal meets the code twice and comes back together. The jammer meets it only once, so its power is spread out, and little of it falls on the data."
  },
  {
    "q": "Why does multiplying by the same code twice give the data back?",
    "options": [
      "$c(t) + c(t) = 0$",
      "The code is a sine wave",
      "$c(t) \\times c(t) = 1$",
      "The code is longer than a bit"
    ],
    "answer": 2,
    "explanation": "Every chip is $+1$ or $-1$, and both give 1 when squared. So $d(t)\\,c(t)\\,c(t) = d(t)$."
  },
  {
    "q": "The receiver has the right code but starts one chip late. What happens?",
    "options": [
      "Bits are read wrongly, because the codes no longer line up",
      "Nothing changes, because the receiver still has the same code",
      "The bit rate doubles",
      "Only the first bit is lost"
    ],
    "answer": 0,
    "explanation": "The receiver must be synchronized to within a fraction of a chip. Good PN codes make the mismatch easy to detect."
  },
  {
    "q": "What happens to the total power of a signal when it is spread?",
    "options": [
      "It stays the same, over a wider band",
      "It grows in step with the code length",
      "It falls to zero",
      "It doubles"
    ],
    "answer": 0,
    "explanation": "The power per hertz falls, but the total does not change."
  },
  {
    "q": "GPS uses 1023 chips in each code period. What processing gain does that give?",
    "options": [
      "10 dB",
      "1023 dB",
      "30 dB",
      "3 dB"
    ],
    "answer": 2,
    "explanation": "$10\\log_{10} 1023 \\approx 30$ dB. This is why GPS works below the noise."
  },
  {
    "q": "Why should a PN code look random?",
    "options": [
      "It is then easier for both sides to remember it",
      "It uses less power",
      "It makes the bits longer",
      "It then matches only itself, in the right position"
    ],
    "answer": 3,
    "explanation": "The receiver can then find the right timing and ignore other signals."
  },
  {
    "q": "A listener sees only what looks like noise on a wide band. What could be there?",
    "options": [
      "Certainly nothing",
      "A spread signal below the noise",
      "Only thermal noise",
      "A signal that uses no power at all"
    ],
    "answer": 1,
    "explanation": "Without the code it is hard to tell the two apart."
  }
]};

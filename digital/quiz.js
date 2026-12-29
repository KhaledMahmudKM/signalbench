// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "Data is sent at 8 kbps with 4-ary modulation. What is the symbol rate?",
    "options": [
      "8 ksymbol/s",
      "4 ksymbol/s",
      "2 ksymbol/s",
      "16 ksymbol/s"
    ],
    "answer": 1,
    "explanation": "$R_s = R_b / \\log_2 4 = 8/2 = 4$. Each symbol carries two bits."
  },
  {
    "q": "In PSK, which property of the carrier holds the data?",
    "options": [
      "Its amplitude",
      "Its frequency",
      "Its duration",
      "Its phase"
    ],
    "answer": 3,
    "explanation": "The amplitude and frequency stay constant. In binary PSK, the phase switches between 0° and 180°."
  },
  {
    "q": "How long does it take to send HELLO at 1 kbps, with 8 bits per character?",
    "options": [
      "40 ms",
      "5 ms",
      "8 ms",
      "400 ms"
    ],
    "answer": 0,
    "explanation": "Five characters need 40 bits, and each bit takes 1 ms."
  },
  {
    "q": "What is on-off keying?",
    "options": [
      "FSK with only one frequency",
      "PSK with the carrier removed",
      "ASK with a low level of zero",
      "Any modulation that sends one bit at a time"
    ],
    "answer": 2,
    "explanation": "For a 0, the transmitter sends nothing. For a 1, it sends the carrier."
  },
  {
    "q": "Binary PSK runs at 8 kbps. What is its null-to-null bandwidth?",
    "options": [
      "8 kHz",
      "16 kHz",
      "4 kHz",
      "32 kHz"
    ],
    "answer": 1,
    "explanation": "In binary, $R_s = R_b = 8$ ksymbol/s, and $B = 2R_s = 16$ kHz."
  },
  {
    "q": "Why do neighbouring symbols in the map differ in only one bit?",
    "options": [
      "It doubles the bit rate",
      "It makes the spectrum narrower",
      "It removes the need for a carrier",
      "A likely mistake then costs only one bit"
    ],
    "answer": 3,
    "explanation": "Noise usually turns a symbol into its neighbour. With this Gray code, that gives one wrong bit instead of two."
  },
  {
    "q": "Going from binary to 4-ary PSK at the same bit rate, what happens to the bandwidth?",
    "options": [
      "It doubles",
      "It stays the same",
      "It halves",
      "It becomes four times as large"
    ],
    "answer": 2,
    "explanation": "Two bits per symbol means half as many symbols per second."
  },
  {
    "q": "Which signal suffers most when the amplitude changes on the way?",
    "options": [
      "ASK",
      "PSK",
      "FSK",
      "All the same"
    ],
    "answer": 0,
    "explanation": "ASK holds the data in the amplitude itself."
  },
  {
    "q": "What does multiplying the data by a carrier do to its spectrum?",
    "options": [
      "It makes it narrower",
      "It removes the side lobes on both sides",
      "It turns it into one line",
      "It moves it to the carrier frequency"
    ],
    "answer": 3,
    "explanation": "The shape stays the same, but it is now centered on the carrier."
  },
  {
    "q": "How many bits does each symbol carry with 16 different symbols?",
    "options": [
      "2",
      "4",
      "8",
      "16"
    ],
    "answer": 1,
    "explanation": "$\\log_2 16 = 4$ bits."
  }
]};

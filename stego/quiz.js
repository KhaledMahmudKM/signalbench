// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "What does steganography do?",
    "options": [
      "It scrambles a message so nobody can read it",
      "It hides that there is a message at all",
      "It proves who sent a message",
      "It makes a message smaller"
    ],
    "answer": 1,
    "explanation": "Encryption protects the content. Steganography hides that anything is being sent."
  },
  {
    "q": "Why are the lowest bits used?",
    "options": [
      "Changing them alters the sound very little",
      "They are never stored in a file",
      "They carry the highest frequencies",
      "They are always 0"
    ],
    "answer": 0,
    "explanation": "The lowest bit of a 16-bit sample changes it by only 1 part in 32,768 of full scale."
  },
  {
    "q": "A mono sound has 44,100 samples per second. You use 1 bit per sample. How many bytes can you hide in 10 seconds?",
    "options": [
      "441,000",
      "44,100",
      "4410",
      "About 55,000"
    ],
    "answer": 3,
    "explanation": "$44{,}100 \\times 10 = 441{,}000$ bits, and $441{,}000 / 8 \\approx 55{,}000$ bytes."
  },
  {
    "q": "Why does saving the sound as MP3 destroy the message?",
    "options": [
      "MP3 removes the file name",
      "MP3 encrypts the samples",
      "MP3 keeps what you hear, not the exact samples",
      "MP3 plays at another speed"
    ],
    "answer": 2,
    "explanation": "The lowest bits are just what a lossy format throws away."
  },
  {
    "q": "How can an analyst suspect hidden data in this kind of file?",
    "options": [
      "The low bits look random where they should not",
      "The file has become longer",
      "The sound is much louder",
      "The sampling rate has changed"
    ],
    "answer": 0,
    "explanation": "In silence the lowest bits are normally all 0. Hidden data makes many of them 1."
  },
  {
    "q": "What should you do before hiding a message that must stay secret?",
    "options": [
      "Make the sound louder",
      "Encrypt it",
      "Use all 16 bits",
      "Repeat it many times"
    ],
    "answer": 1,
    "explanation": "If someone finds the message, it is still unreadable. Encrypted data also looks random, which makes it harder to notice."
  }
]};

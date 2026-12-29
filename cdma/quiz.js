// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "What separates the users in CDMA?",
    "options": [
      "Their frequency",
      "Their time slot",
      "Their code",
      "Their antenna"
    ],
    "answer": 2,
    "explanation": "All users send at the same time on the same frequency. Only the codes are different."
  },
  {
    "q": "Two Walsh codes are multiplied chip by chip and added up. What is the result?",
    "options": [
      "The length of the code",
      "1",
      "It depends on the data",
      "0"
    ],
    "answer": 3,
    "explanation": "That is what orthogonal means: the other user cancels out."
  },
  {
    "q": "What is the near-far problem?",
    "options": [
      "A strong nearby user drowns a weak distant one",
      "Distant users need another frequency",
      "Nearby users cannot hear the base station",
      "Codes become longer with distance"
    ],
    "answer": 0,
    "explanation": "Codes that are not perfectly orthogonal let some of each user through, and a strong user leaks more."
  },
  {
    "q": "How do CDMA networks fight the near-far problem?",
    "options": [
      "They give strong users a longer code",
      "They control the power of every phone",
      "They remove the noise",
      "They send each bit twice"
    ],
    "answer": 1,
    "explanation": "The base station tells each phone to turn its power up or down, so all signals arrive about equally strong."
  },
  {
    "q": "Each bit is spread over 32 chips. What happens to the bandwidth?",
    "options": [
      "It stays the same",
      "It is 32 times smaller",
      "It is 32 times larger",
      "It doubles"
    ],
    "answer": 2,
    "explanation": "Chips are 32 times shorter than bits, so the spectrum is 32 times wider."
  },
  {
    "q": "Is CDMA alone enough to keep a call secret?",
    "options": [
      "Yes, the sum looks like noise",
      "No, anyone who knows or finds the code can listen",
      "Yes, each code is used only once",
      "No, because the codes change the frequency"
    ],
    "answer": 1,
    "explanation": "The codes of public systems are known. Secrecy needs encryption of the data."
  },
  {
    "q": "What is correlation in a CDMA receiver?",
    "options": [
      "Adding a delay so that all signals line up",
      "Measuring how well the signal matches a code",
      "Removing the carrier",
      "Counting the users"
    ],
    "answer": 1,
    "explanation": "Multiply chip by chip and average: a large result means a good match."
  },
  {
    "q": "Codes of length 8 are used. At most how many users can have fully orthogonal codes?",
    "options": [
      "4",
      "16",
      "64",
      "8"
    ],
    "answer": 3,
    "explanation": "There are only as many orthogonal codes as there are chips."
  },
  {
    "q": "You make random codes 4 times as long. What happens to the interference from another user?",
    "options": [
      "It halves",
      "It stays the same",
      "It doubles",
      "It becomes 16 times smaller"
    ],
    "answer": 0,
    "explanation": "It goes as $1/\\sqrt{L}$, and $\\sqrt{4} = 2$."
  },
  {
    "q": "Why are random-like codes used from phone to tower, instead of only Walsh codes?",
    "options": [
      "They work without any power control",
      "They are shorter",
      "Phones do not all arrive in step",
      "They carry more bits"
    ],
    "answer": 2,
    "explanation": "Walsh codes are orthogonal only when they start together."
  }
]};

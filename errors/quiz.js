// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "The message 1011 gets an even parity bit. What is the bit?",
    "options": [
      "1",
      "0",
      "Either one",
      "It needs two bits"
    ],
    "answer": 0,
    "explanation": "1011 holds three 1s, so the parity bit must be 1 to make the number even."
  },
  {
    "q": "Two bits flip in a frame with one parity bit. What does the receiver do?",
    "options": [
      "It repairs both bits",
      "It finds one of them",
      "It asks for the frame again",
      "It accepts the damaged frame"
    ],
    "answer": 3,
    "explanation": "Two flips leave the number of 1s even, so the check still fits."
  },
  {
    "q": "Why does Ethernet use a CRC instead of a parity bit?",
    "options": [
      "It can repair the frame",
      "It needs fewer bits",
      "It also finds bursts and most other damage",
      "It keeps the data secret"
    ],
    "answer": 2,
    "explanation": "Noise often hits several bits in a row. The 32-bit CRC of Ethernet finds every burst of up to 32 bits."
  },
  {
    "q": "How many wrong bits can Hamming (7,4) repair in each block?",
    "options": [
      "None, it only detects",
      "One",
      "Two",
      "Three"
    ],
    "answer": 1,
    "explanation": "Its distance is $d_\\text{min} = 3 = 2 \\cdot 1 + 1$, so it repairs one bit."
  },
  {
    "q": "When is repairing errors better than asking for the frame again?",
    "options": [
      "When the way is long, such as from a spacecraft",
      "When errors never happen",
      "When the receiver is close by",
      "When the frame is very short"
    ],
    "answer": 0,
    "explanation": "A repeat would take minutes or hours, so the sender adds enough check bits for the receiver to repair the data."
  },
  {
    "q": "An attacker changes a file and its CRC. Which method would reveal it?",
    "options": [
      "A longer CRC",
      "A Hamming code",
      "A second checksum",
      "An HMAC with a secret key"
    ],
    "answer": 3,
    "explanation": "Anyone can calculate a CRC, checksum or Hamming code. An HMAC cannot be calculated without the key."
  },
  {
    "q": "What is the Hamming distance between 10110 and 10011?",
    "options": [
      "1",
      "3",
      "2",
      "5"
    ],
    "answer": 2,
    "explanation": "They differ in the third and the fifth bit."
  },
  {
    "q": "A code has a smallest distance of 3 between valid frames. What can it do?",
    "options": [
      "Repair one wrong bit in a frame",
      "Repair any three wrong bits in a frame",
      "Find no errors",
      "Encrypt the frame"
    ],
    "answer": 0,
    "explanation": "A frame with one wrong bit is still closest to the right one."
  },
  {
    "q": "Random noise replaces a whole frame with a CRC-16. How often does it look valid, about?",
    "options": [
      "1 in 16",
      "Never",
      "1 in 256",
      "1 in 65,536"
    ],
    "answer": 3,
    "explanation": "$2^{-16} = 1/65{,}536$."
  },
  {
    "q": "Memory in servers repairs single-bit errors. Why not just detect them?",
    "options": [
      "Repair needs fewer check bits",
      "Memory cannot ask the sender to send again",
      "Detection is slower",
      "Errors in memory always come in pairs of two bits"
    ],
    "answer": 1,
    "explanation": "The original value is gone, so the check bits must be enough to restore it."
  }
]};

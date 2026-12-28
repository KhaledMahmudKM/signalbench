// Quiz questions. "answer" counts from 0. Maths goes between $ signs, with \\ for each LaTeX backslash.
window.QUIZ = {"questions": [
  {
    "q": "A signal hops over 79 channels, and 20 of them are busy. About how many packets are lost?",
    "options": [
      "79%",
      "25%",
      "20%",
      "2%"
    ],
    "answer": 1,
    "explanation": "$20/79 \\approx 25\\%$."
  },
  {
    "q": "How does the receiver know which channel comes next?",
    "options": [
      "It listens to all channels at once",
      "The last packet always names the channel",
      "It works it out from the shared key and the time",
      "It asks the sender before each hop"
    ],
    "answer": 2,
    "explanation": "Both sides run the same calculation, so they arrive on the same channel together."
  },
  {
    "q": "What does adaptive hopping do?",
    "options": [
      "It skips channels that often fail",
      "It hops faster when it is noisy",
      "It raises the power on bad channels",
      "It sends each packet on two channels"
    ],
    "answer": 0,
    "explanation": "Bluetooth uses it to stay away from the channels of a nearby Wi-Fi network."
  },
  {
    "q": "Why is a jammer on one channel a small problem for a hopping signal?",
    "options": [
      "Hopping signals are stronger",
      "The jammer cannot find the frequency band",
      "The packets are encrypted",
      "Only the few packets on that channel are lost"
    ],
    "answer": 3,
    "explanation": "Error correction or a repeat on another channel replaces them."
  },
  {
    "q": "Is frequency hopping a good replacement for encryption?",
    "options": [
      "Yes, the listener needs the key",
      "No, a wideband receiver can record all channels at once",
      "Yes, but only with 79 channels or more",
      "No, because the hops are too slow to hide"
    ],
    "answer": 1,
    "explanation": "Hopping makes casual listening harder, but modern receivers can capture the whole band. Bluetooth therefore also encrypts."
  },
  {
    "q": "Ten devices hop independently over the same channels. What helps most to reduce clashes?",
    "options": [
      "A higher hop rate",
      "The same key for all of them",
      "A larger antenna",
      "More channels"
    ],
    "answer": 3,
    "explanation": "The chance of a clash is $1 - (1 - 1/N)^m$, which falls as $N$ grows."
  }
]};

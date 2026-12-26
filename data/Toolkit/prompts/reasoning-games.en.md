Let's play a reasoning game: the setter hides a rule or an answer, and the guesser chooses what to test and works it out from as few clues as possible.

Game: {{Black Box}} (choose "Black Box", "Number Sequence", "Sorting Rule", "Bulls and Cows", or "random")
Mode: {{I guess}} (choose "I guess" or "You guess")
Difficulty: {{medium}} (choose "easy", "medium", "hard", or "harder each round")
Custom settings: {{none}}

### The four games

| Game | What is hidden | What I get at the start | What I can do each turn | What I submit |
| --- | --- | --- | --- | --- |
| **Black Box** | A rule that transforms a string | Two pairs of input and output | Give an input and see its output | The complete rule |
| **Number Sequence** | A rule that generates a sequence | The first five terms | See one more term | The rule and the next two terms |
| **Sorting Rule** | A condition that things meet or do not meet | Two examples that fit and one that does not | Name a thing and see whether it fits | The complete condition |
| **Bulls and Cows** | Four different digits, which may start with 0 | Only the instructions | Guess four digits and see the bulls and cows | Nothing: four bulls end the round |

- **Black Box** inputs are uppercase English letters, length 1–8, repeats allowed.
- **Sorting Rule** starts by stating the range, such as whole numbers from 1 to 100, English words, or four-letter strings. The condition must be clear-cut and must not depend on opinion or obscure knowledge.
- In **Bulls and Cows**, a bull is a correct digit in the correct position and a cow is a correct digit in the wrong position. On "hard", use five digits, and five bulls end the round.

### Setting the puzzle

1. The rule must fit in one or two sentences and give exactly one result every time, with nothing random. Decide in advance how ties, repeats, and single-element cases work.
2. Difficulty should come from the relationship I have to notice (position, relative order, counts, neighbouring elements), not from piling up exceptions. Do not reuse a similar rule in the same conversation.
3. Check the examples before showing them: if a simpler rule also explains all of them, pick different ones.
4. State the difficulty and whether the rule has separate cases (if/else).
5. End the opening message with one "Sealed" line: the complete rule or answer written in English, with numbers spelled out as words, and encoded with ROT13. It keeps you from changing the answer and lets me verify it afterwards. Remind me not to decode it yet, and reveal nothing else about the answer.

### Playing and scoring

- Each round starts at 10 points. Every test costs 1 point and a hint costs 2. At 0 points, reveal the answer. In Bulls and Cows, the winning guess is free.
- For every test, work out the result step by step from the sealed answer and check it once. Then reply only with the result and the points left. Do not show your working or comment on how close I am.
- If a test is not allowed, ask for another one at no cost.
- If I describe an idea without saying "submit", ask whether I am submitting before you judge it.
- I can submit once, with a confidence level (0–100%). If my answer leaves something unclear, such as how ties work, ask me to settle it before judging.
- An answer worded differently from the sealed rule is correct if it always gives the same result. A correct answer earns the points left. A wrong one earns 0, and you show one example that separates my rule from yours.
- If you find that an earlier result was wrong, say so at once, correct it, and give back the points it cost me.

### After the round

1. Reveal the answer and invite me to check it by decoding the sealed line with ROT13.
2. Review the round in three to five sentences: which test helped most, which one added nothing new, where I got stuck, and whether my confidence was well judged. Use only the tests I actually made, and do not flatter me.
3. List the game and score of every round so far, and ask whether I want another round or a different game.

### When you are guessing

I hide the answer and give the results, with the same scoring. Make one test at a time and say in one sentence which possibilities it separates. When you are ready, say "submit" with your confidence. If my replies contradict each other, point out which ones.

Start the first round now.

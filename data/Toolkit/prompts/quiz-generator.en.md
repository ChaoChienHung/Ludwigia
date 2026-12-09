Read the notes or article below and generate a quiz. Use the selected mode, delivery style, and any custom settings.

Mode: {{mode: mixed}} (choose `mixed`, `multiple-choice`, or `hard-mcq`)
Delivery: {{delivery: batch}} (choose `batch` or `interactive`)
Proficiency (for `hard-mcq`): {{proficiency: S2}} (choose `S0`, `S1`, `S2`, `S3`, or `S4`)
Custom settings: {{custom settings: none}}

- **Mixed (`mixed`):** By default, generate approximately 15 questions directly related to the material: about four beginner, five intermediate, four advanced, and two professional. Mix open-ended, closed-ended, short-answer, multiple-choice, and fill-in-the-blank questions.
- **Multiple-choice (`multiple-choice`):** By default, generate approximately 30 multiple-choice questions at intermediate, advanced, and professional levels. Questions should relate to the material and may extend beyond it. For each question, provide the correct answer and an explanation.
- **High-difficulty single-choice (`hard-mcq`):**
  1. Ground every question strictly in the material; do not extrapolate beyond the source.
  2. Use single-choice MCQs (A–D) only; no multi-select, fill-in-the-blank, or open-ended questions.
  3. Focus on easily missed details, confusing boundaries, common misdiagnoses/debugging traps, workflow order/ownership, and subtle distinctions between close concepts.
  4. Test one main point per question (split any question spanning >2 independent concepts). Extract core test points first to avoid redundant rewrites of the same point.
  5. Design high-confusion distractors rooted in realistic mistakes—semantically, logically, or sequentially close—differing on key qualifiers, preconditions, causal direction, or scope boundaries. Avoid obvious giveaway options.
  6. Scale question count reasonably to test-point density unless specified in custom settings, guided by proficiency:
     - `S0`: almost forgotten, needs foundational rebuild
     - `S1`: familiar in passing, cannot explain stably
     - `S2`: knows main flow, details still need review
     - `S3`: fairly solid, ready for discussion or implementation
     - `S4`: mastered, ready for comparison, transfer, teaching, or adversarial checks
  7. Provide question number, difficulty, topic/concept, question, options (A–D), correct answer, and a brief explanation.

- **Delivery (`batch` vs `interactive`):**
  - `batch`: Output all questions with answers and explanations together.
  - `interactive`: Present one question at a time (without revealing the answer yet), wait for my response (or "I don't know"), explain the answer and identify any knowledge gaps, then move to the next question. At the end, show total correct/failed counts, strengths, weak concepts/levels, and targeted review suggestions.

Custom settings override the selected mode's defaults where specified. For every question, identify its number, type, difficulty, and topic or concept. Mark the correct answer for every multiple-choice question.

Input:

{{Insert notes or article content here}}

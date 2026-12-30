# UNKNOWN

What can I explain in my own words? Where do I start guessing?

Keep only questions that are still open. Write each one as a sentence with a blank: say what you can justify, and put `___` where you’d start guessing.

## Inbox

- [ ] [A term, a question, or two observations that don’t seem to fit.]

## Open questions

- [ ] [Write the part you can justify. Leave `___` where you can’t.] ([source])

## Exploring

- [ ] [Move the sentence here when you start working on it.]
  - Next step — [The smallest check that could fill the blank.]

## Deferred

- [ ] [A sentence worth coming back to.]
  - For now — [What I’ll put in the blank until I know.]
  - Revisit when — [A specific event, result, or date.]

---

## How do I write the blank?

One sentence is enough. Move it between sections without copying it.

- **Definition** — Inductive bias means `___`.
- **Meaning here** — In “Alignment improved by 5%” (Table 3), the authors measured `___` and compared it with `___`.
- **Mechanism** — Adding X improves the result because `___`.
- **Relationship** — Figure 3 covers new users, but the conclusion says all users. That holds only if `___`.
- **Procedure** — To get from A to B, I first need to `___`.
- **Decision** — Switching models is worth losing a week of writing time only if the gain is at least `___`.

These are examples, not labels to fill in. The sentence already shows what’s missing.

If you can’t place the blank yet, leave what caught your attention in the Inbox. Move it to Open questions once you can.

If nothing fits the blank, doubt the rest of the sentence. “Adding X improves the result because `___`” already assumes that it does.

## Examples

Each pair shows a raw thought and the entry it becomes. An agent can follow the same pattern. Use only what the person said or the source shows, and leave the rest blank.

**A vague question → Open questions**

> The paper says they “freeze the encoder”. I know what freezing is, but why do it here?

```md
- [ ] The authors freeze the encoder because training it as well would `___`. (Section 3.2)
```

**A choice without a standard → Open questions**

> Should I use SQLite or Postgres? Only I use the app right now.

```md
- [ ] SQLite is enough for one user. I’d need Postgres once `___`.
```

**Something feels off, but there’s no blank yet → Inbox**

> Training loss keeps falling, but the samples look worse. Weird.

```md
- [ ] Training loss keeps falling, but the samples look worse.
```

**A check is under way → Exploring**

> The API is slow on the first call only. I’ll log the connection time and see.

```md
- [ ] Only the first API call is slow because `___`.
  - Next step — Log the connection time for the first and second calls.
```

**It can wait → Deferred**

> No idea how many people will sign up. I’ll plan for 100 and look again after launch.

```md
- [ ] In the first month, `___` people will sign up.
  - For now — 100.
  - Revisit when — One week after launch.
```

## When a question is settled

A question is settled when you can fill the blank and say why. Decide what you’ll need later, then remove the entry. Skip anything you won’t use again.

- **Look it up** — Find the related note in your knowledge base (e.g. Nexus) and add what’s missing.
- **Recall it** — Turn it into a practice question in your review system (e.g. Mentorion).
- **Apply it elsewhere** — Extract a maxim for your playbook (e.g. Phronesis). When does it apply, what should you do, and when would it fail?

If the answer reveals another gap, keep only the new question. Once I know how alignment was measured, I might still write, “A 5% gain is worth switching models only if `___`.”

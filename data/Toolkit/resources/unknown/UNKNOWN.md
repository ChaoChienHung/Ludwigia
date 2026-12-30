# UNKNOWN

What can I explain in my own words? Where do I start guessing?

Keep only questions that are still open. Write each one as a single question: say what you can justify, then ask about the first thing you can’t.

## Inbox

- [ ] [A term, a question, or two observations that don’t seem to fit.]

## Open questions

- [ ] [What I can justify, then what I can’t explain, do, or decide?] ([source])

## Exploring

- [ ] [Move the question here when you start working on it.]
  - Next step — [The smallest check that could answer it.]

## Deferred

- [ ] [A question worth coming back to.]
  - Revisit when — [A specific event, result, or date.]

---

## How do I write the question?

One line is enough. Move it between sections without copying it.

- **Definition** — What is the definition of inductive bias?
- **Meaning here** — “Alignment improved by 5%” (Table 3): what is the meaning of alignment here, and what is the baseline?
- **Mechanism** — What is the reason adding X improves the result?
- **Relationship** — Figure 3 covers new users, but the conclusion says all users. What is the condition for that to hold?
- **Procedure** — What is the first step from A to B?
- **Decision** — Switching models costs a week of writing time. What is the smallest gain that would make it worth it?

Name what you’re asking for: a definition, a meaning, a reason, a condition, a step, or a standard. Then the question shows what’s missing without a separate label.

If you can’t ask a question yet, leave what caught your attention in the Inbox. Move it to Open questions once you can.

If no answer fits, doubt the part you took as known. “What is the reason adding X improves the result?” already assumes that it does.

## Examples

Each pair shows a raw thought and the entry it becomes. An agent can follow the same pattern. Use only what the person said or the source shows, and don’t answer the question in the entry.

**A vague question → Open questions**

> The paper says they “freeze the encoder”. I know what freezing is, but why do it here?

```md
- [ ] What is the authors’ reason for freezing the encoder? (Section 3.2)
```

**A choice without a standard → Open questions**

> Should I use SQLite or Postgres? Only I use the app right now.

```md
- [ ] SQLite is enough for one user. What is the condition for switching to Postgres?
```

**Something feels off, but there’s no question yet → Inbox**

> Training loss keeps falling, but the samples look worse. Weird.

```md
- [ ] Training loss keeps falling, but the samples look worse.
```

**A check is under way → Exploring**

> The API is slow on the first call only. I’ll log the connection time and see.

```md
- [ ] What is the reason only the first API call is slow?
  - Next step — Log the connection time for the first and second calls.
```

**It can wait → Deferred**

> No idea how many people will sign up. I’ll look again after launch.

```md
- [ ] What is the number of sign-ups in the first month?
  - Revisit when — One week after launch.
```

## When a question is settled

A question is settled when you can answer it and say why. Decide what you’ll need later, then remove the entry. Skip anything you won’t use again.

- **Look it up** — Find the related note in your knowledge base (e.g. Nexus) and add what’s missing.
- **Recall it** — Turn it into a practice question in your review system (e.g. Mentorion).
- **Apply it elsewhere** — Extract a maxim for your playbook (e.g. Phronesis). When does it apply, what should you do, and when would it fail?

If the answer reveals another gap, keep only the new question. Once I know how alignment was measured, I might still ask, “Is a 5% gain worth switching models?”

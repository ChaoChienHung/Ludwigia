# UNKNOWN

What can I explain in my own words? Where do I start guessing?

Keep only questions that are still open. Write each one as a single question: say what you can justify, then ask about the first thing you can’t.

## Inbox

- [ ] [Something that caught your attention but isn't a clear question yet.]

## Needs research

- [ ] U-001 [A question that a document, a paper, the code, or public data should answer?]
  - Impact: [Which decision or step is waiting for this?]
  - Where to look: [The most likely source.]

## Needs clarification

- [ ] U-002 [A clear question that only a certain person can answer?]
  - Impact: [Which decision or step is waiting for this?]
  - Confirm with: [Who is most likely to know?]
  - Already checked: [Where you looked, and what was missing.]

## Needs validation

- [ ] U-003 [A question nobody can answer without trying it?]
  - Impact: [Which decision or step is waiting for this?]
  - Method: [The smallest test that could answer it.]
  - Decision rule: [Which result leads to which choice?]

---

## How do I write the question?

The question itself fits on one line. Move an entry between sections without copying it.

- **Definition** — What is the definition of inductive bias?
- **Meaning here** — “Alignment improved by 5%” (Table 3): what is the meaning of alignment here, and what is the baseline?
- **Mechanism** — What is the reason adding X improves the result?
- **Relationship** — Figure 3 covers new users, but the conclusion says all users. What is the condition for that to hold?
- **Procedure** — What is the first step from A to B?
- **Decision** — Switching models costs a week of writing time. What is the smallest gain that would make it worth it?

Name what you’re asking for: a definition, a meaning, a reason, a condition, a step, or a standard. Then the question shows what’s missing without a separate label.

If you can’t ask a question yet, leave what caught your attention in the Inbox. Once you can, move it to the section that matches where the answer is.

If no answer fits, doubt the part you took as known. “What is the reason adding X improves the result?” already assumes that it does.

## Where is the answer?

The section says how you expect to get the answer.

- **Needs research** — Someone has already written it down. Look it up and note the source.
- **Needs clarification** — A person has it: a requirement, the reason for a past decision, or what a term means internally. The question is already clear; if it isn’t, it belongs in the Inbox.
- **Needs validation** — There is no answer yet. Only a test or a trial will give you one.

If you can’t tell, start with Needs research. If that turns up nothing, move the entry to Needs clarification and fill in “Already checked”. If the person doesn’t know either, move it to Needs validation.

An agent looks up the first kind itself. For the second, it prepares the question for the user and never guesses the answer. For the third, it proposes the smallest test.

## What do I fill in?

- **ID** — Give a question an ID such as `U-004` when it leaves the Inbox: one higher than the largest in the file. Keep the ID when the entry moves or the wording changes.
- **Impact** — If nothing is waiting for the answer, you may not need the question.
- **Working assumption** (optional) — What you’ll go with until you have the answer.
- **Progress** (optional) — For example `Asked, waiting for a reply` or `Deferred until 2027-02-01`. A deferred question stays in its section.
- **Answer** (optional) — What someone replied. Keep it here until it is checked and the entry is settled.

Skip a line you can’t fill in yet, except “Confirm with”.

## Examples

Each pair shows a raw thought and the entry it becomes. An agent can follow the same pattern. Use only what the person said or the source shows, and don’t answer the question in the entry.

**It should be written down → Needs research**

> The paper says they “freeze the encoder”. I know what freezing is, but why do it here? I need to know before I copy their setup.

```md
- [ ] U-004 What is the authors’ reason for freezing the encoder? (Section 3.2)
  - Impact: Whether to copy their setup.
  - Where to look: The paper’s ablations and appendix.
```

**It isn’t written down, but someone knows → Needs clarification**

> The design doc and the PR both say Redis, but not why we didn’t stay on Postgres. The backend team decided that. I can’t remove the cache layer until I know, so I’m leaving it in.

```md
- [ ] U-005 What is the reason the design chose Redis over the existing Postgres?
  - Impact: Whether the cache layer can be removed.
  - Confirm with: The backend team.
  - Already checked: The design doc and the PR; neither gives a reason.
  - Working assumption: Keep Redis.
```

**Nobody can know without trying → Needs validation**

> The API is slow on the first call only. If it’s the connection, I’ll open one at startup. I’ll log the connection time and see.

```md
- [ ] U-006 Is connection time the reason only the first API call is slow?
  - Impact: Whether to open a connection at startup.
  - Method: Log the connection time for the first and second calls.
  - Decision rule: If it accounts for most of the difference, open the connection at startup.
```

**Something feels off, but there’s no question yet → Inbox**

> Training loss keeps falling, but the samples look worse. Weird.

```md
- [ ] Training loss keeps falling, but the samples look worse.
```

**It can wait → same section, with “Progress”**

> No idea how many people will sign up. I’ll look at the numbers on February 1.

```md
- [ ] U-007 What is the number of sign-ups in the first month?
  - Progress: Deferred until 2027-02-01
```

## When a question is settled

A question is settled when you can answer it and say why. Decide what you’ll need later, then remove the entry. Skip anything you won’t use again.

- **Look it up** — Find the related note in your knowledge base (e.g. Nexus) and add what’s missing.
- **Recall it** — Turn it into a practice question in your review system (e.g. Mentorion).
- **Apply it elsewhere** — Extract a maxim for your playbook (e.g. Phronesis). When does it apply, what should you do, and when would it fail?

If the answer reveals another gap, keep only the new question. Once I know how alignment was measured, I might still ask, “Is a 5% gain worth switching models?”

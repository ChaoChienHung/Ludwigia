# Subagent Brief Template

A subagent starts cold and sees only this brief. After writing it, ask yourself: could an engineer who has never seen this conversation finish the work and return the evidence I want from this alone? If not, add what is missing.

## Template

```markdown
## Task: <node id> — <goal in one sentence>

### Background
<What the whole task is doing (1-2 sentences), which part this node owns, and who will use its result.>

### Confirmed facts
- <fact> (`path/to/file.ext:line`)
- <fact> (`path/to/other.ext:line`)
<Only what the main agent has confirmed itself; mark guesses as guesses.>

### Scope
- May read: <directories or files; or "the whole repo, starting from X">
- May write: <specific files or directories; for read-only tasks, "write no files">
- Must not touch: <for example generated files, shared settings, other nodes' file scope>

### What to do
<The complete outcome, not step-by-step instructions. State necessary limits: which existing component to reuse, which rules to follow, no new dependencies.>

### Completion conditions
- [ ] <checkable condition>
- [ ] <checkable condition>

### What to return
- Files changed (one per line, with what changed)
- Checks run, with the key parts of their raw output (including failures)
- Anything not done or uncertain, stated directly
- Out-of-scope findings: list them, but do not act on them

### If there is a problem
For out-of-scope problems, anything that contradicts the confirmed facts, or a need for an irreversible action: stop and explain it in the report. Do not widen the scope or work around it.
```

## Writing tips

- **Give facts a location.** "The setting is at `config/app.json:42`" saves the subagent a search compared with "it is in the config file", and makes verification easier for you.
- **Give the outcome, not a script.** Write "page X does not overflow at phone width and passes test Y", not "open file A and change line 10". The latter means you have already done the work, so there is no point dispatching it.
- **Write the scope as paths.** "Only change API-related code" is vague; `src/api/**` is clear.
- **Make the return format verifiable.** Ask for raw output and paths, not just "pass/fail".
- **Attach evidence when returning work.** Write only the differences: which completion condition failed, the evidence, and the corrected condition; the rest carries over.

## Differences for exploration briefs

For nodes that only read, look things up, or take inventory:

- Under "May write", put "write no files"
- Change the return format to: conclusions, the source of each one (path:line or URL), what was not found, and where you looked
- Say that you want conclusions, not raw text: "report the list of call sites and what each is for; do not paste whole files"

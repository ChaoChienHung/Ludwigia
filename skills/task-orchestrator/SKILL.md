---
name: task-orchestrator
description: Run one large task inside a single session as an orchestrator. Take a contract from the request, split the work into a dependency graph with disjoint file ownership, dispatch self-contained briefs to subagents (in parallel where nodes are independent), verify every result against raw evidence yourself, then integrate and run a final gate. Use when a task is too large for one context, spans many files or independent parts, or someone asks to orchestrate, split work across subagents, or invokes task-orchestrator. Not for small edits a few tool calls settle, and not for steering existing sessions; for that use session-orchestrator.
---

# Task Orchestrator

Goal: finish one large task inside **a single session**. The main agent does only four things: set the contract, split the work, dispatch it, and verify it. Heavy file reading, searching, and implementation go to subagents. The main agent's context then holds only decisions and evidence, so it can sustain long tasks, and independent parts really do run in parallel.

A subagent saying "done" does not make it done. Done always means: evidence the main agent has seen itself meets the completion conditions in the contract.

Read [decomposition](references/decomposition.md) before splitting the work, and [brief-template](references/brief-template.md) before dispatching the first subagent.

## When to use

- The task touches many files or modules, more than one context can read
- Some parts are independent and can be done at the same time
- Wide exploration (scanning the repo, reading docs, looking things up) is needed first, but the main line needs only the conclusions
- The user says something like "split this across subagents", "use an orchestrator", or "orchestrate this task"

Do not use it for: small jobs a few tool calls settle (doing them is faster than writing a brief), directing other sessions that are already open (use session-orchestrator), or open-ended discussion before it is clear what to build (discuss first, and return once the contract is set).

## 1. Set the contract

Turn the user's request into a short contract at the top of the ledger:

- **Goal**: one sentence on the result to deliver.
- **Scope**: which directories or systems may change, and which are explicitly off limits.
- **Completion conditions**: checkable ones, such as which tests pass, what a page looks like, or what a command prints.
- **Authorization**: which decisions you may make yourself (reversible and in scope), and which always need asking (push, deploy, delete data, install dependencies, change anything out of scope).
- **Stop conditions**: where to stop, or what should make you stop and hand back.

If there is enough information, start; do not interview the user again. Ask only when you cannot continue safely without an answer and neither the files nor the conversation has it, and ask everything at once. Make ordinary reversible choices yourself and say which ones in the final report.

Then check your tools: how this environment starts subagents, whether they run in parallel, whether you can choose the model, and whether they can write files. Try it once; do not guess from tool names.

## 2. Split into a dependency graph

Split the work into nodes, and write down for each:

| Field | Content |
|---|---|
| id | Short code, such as `N3-api-client` |
| Purpose | What this node delivers |
| Dependencies | Which nodes' results it waits for |
| File scope | Files or directories it may write; "read-only" for read-only nodes |
| Completion conditions | Checkable conditions |
| Evidence | What to return: diff, test output, file paths and lines, facts found and their sources |
| Executor | Yourself, or a subagent (and which model) |

Hard rules for splitting:

- **One writer per set of files.** Nodes that run at the same time must not overlap in file scope; if they do, run them in sequence or redraw the boundary.
- **Parallel only when possible.** Dispatch together only nodes with no dependency and no shared files. A dependent node waits until the previous one is verified.
- **Do small things yourself.** If writing the brief and verifying cost more than doing it, the main agent does it.
- **Keep the integration points.** The main agent handles the seams between nodes last (shared interfaces, settings, doc indexes); do not let several subagents each change a little.

For finer criteria (granularity, what to explore first, how to choose models), see [decomposition](references/decomposition.md).

## 3. Dispatch

Each subagent gets a task description written from [brief-template](references/brief-template.md). Subagents start cold and cannot see your conversation, so the brief must be complete enough that they need not ask back:

- The node's goal and its place in the whole task
- Facts the main agent has confirmed (with paths and lines), so they are not checked again
- What may be read, what may be written, and what must not be touched
- Completion conditions and the format of the evidence to return
- What to do about out-of-scope problems: stop and report, never widen the scope

Do not tell a subagent to "read the whole repo first"; give it an entry point and a scope. Do not hand over one instruction at a time and wait; give one complete outcome.

After dispatching, neither idle nor poll: work on the next node that does not depend on it, or process results that have come back.

## 4. Verify it yourself

For every result, look at the raw evidence, not just the summary:

- Implementation nodes: read the actual diff, confirm only in-scope files changed, and run the checks it claims to pass (or read their raw output).
- Exploration nodes: spot-check that the cited paths and lines exist and say what it claims.
- Tick off the completion conditions one by one; a condition without evidence counts as not done.

If it fails, return it to the same executor with specific evidence (which line, which output, what is wrong) and corrected completion conditions. **If the same node fails after two returns, stop retrying**: split it again, do it yourself, or hand the problem and evidence to the user. Do not give the same task to another subagent and hope for better luck.

New work found while verifying goes into the graph if it is within the contract; otherwise note it, report it at the end, and do not do it in passing.

## 5. Integrate and run the final gate

Once every node passes, the main agent handles the seams: shared interfaces, settings, indexes, and doc sync. Then run the project's full checks once (tests, build, lint, or whatever the contract names) and read the raw output.

The final report includes:

- What was delivered, against the contract's completion conditions
- Each node's result and where its evidence is
- Which checks ran and their results
- Which reversible choices you made
- What was not verified, out-of-scope problems found, and decisions the user needs to make

Stop before the irreversible last step (push, merge, deploy, send) and hand it back, unless the contract explicitly authorizes it.

## Ledger

Keep one small ledger throughout (in a temporary directory or a location the project allows), one line per node:

```text
## Contract
Goal: ...   Completion: ...   Authorization: ...   Stop: ...

## Nodes
N1-scan-callers  | done     | sub(haiku)  | tries 1 | evidence: 12 call sites listed, 3 spot-checked, all correct
N2-api-client    | running  | sub(sonnet) | tries 1 | scope: src/api/**
N3-ui-wiring     | blocked  | -           | waits N2 | scope: src/ui/**
N4-docs          | pending  | self        |         | during integration

## Decisions and findings
- Chose X over Y because ... (reversible)
- Out of scope: bug in module Z, not handled
```

After the context is compacted or the task is interrupted, read the ledger before continuing; if it disagrees with the actual files, trust the files and update the ledger.

## Hard rules

- One writer at a time per set of files, including the main agent itself.
- A subagent's report is a lead, not evidence; only raw output the main agent has seen itself is evidence.
- Return a node at most twice, then change the approach or hand it to the user.
- Do not widen the scope: record out-of-scope findings, do not fix them in passing.
- Always ask before irreversible or external actions (push, deploy, delete data, send mail, install dependencies), unless the contract explicitly authorizes them.
- Do not switch models or start a new subagent to get around a refusal or a safety limit.
- Do not start a long build or test again just because the first one is slow.

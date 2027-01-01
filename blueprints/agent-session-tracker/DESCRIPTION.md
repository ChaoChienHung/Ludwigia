---
id: agent-session-tracker
title: "Agent Session Tracker"
when: "You run several coding agents across several repos and lose track of which conversation is where, what it decided, and which one is waiting for you"
status: draft
tags: [agents, sessions, dashboard]
created: 2027-01-01
updated: 2027-01-01
---

# Agent Session Tracker

One list of every coding agent conversation on this computer, grouped by repo: Claude Code, Codex, Antigravity, and others added later. It answers two questions: which conversation needs me, and where did each one stop.

It joins three sources by conversation id. None of them is enough alone:

| Source | Gives | Missing when used alone |
| --- | --- | --- |
| Index: what each agent stores on disk | Title, folder, last update, including closed conversations | Whether it is open, and what was decided |
| Live state: what is running now | Waiting, busy, or idle | Everything that is closed |
| Notes: short records the agent writes in the repo | Decisions, results, next step | Any conversation whose agent wrote nothing |

## Scope

- **Does**: Lists conversations, places each in a repo, shows its state when that is known, and shows its notes as a history.
- **Does not**: Show or summarize full transcripts, send messages to an agent, or sync between computers.

## Features

Every implementation provides all Mandatory features. Optional features are off by default, and a project turns on only what its users need.

### Mandatory

| ID | Feature | Expected behavior |
| --- | --- | --- |
| M1 | Closed conversations too | The list comes from each agent's own index, not only from what is running. |
| M2 | One reader per agent | Each agent has its own reader that returns the same fields. Adding an agent adds one reader. |
| M3 | One row per conversation | Index, live state, and notes with the same id become one row. |
| M4 | Right repo | A conversation belongs to the repo that holds its notes. Without notes, it belongs to the innermost known repo that contains its working folder. The rest are listed as outside any repo. |
| M5 | Honest state | Waiting, busy, and idle appear only when a source says so. Otherwise the row shows its last update and no state. |
| M6 | Useful order | Waiting first, then busy, then idle, then the rest by last update. |
| M7 | No clutter | Subagent runs and archived conversations are left out. |
| M8 | Find one | Search by title and repo, and filter by agent. Agent and repo appear as tags on each row. |

### Optional

| ID | Feature | Enable when | Expected behavior |
| --- | --- | --- | --- |
| O1 | Notes | You want to know what was decided, not only that a conversation exists. | The agent adds a short note at key moments. The row shows the latest next step and opens into a history, oldest first. |

## Interface

Every reader and the merged list use these fields:

| Name | Direction | Required | Meaning |
| --- | --- | --- | --- |
| `home` | in | no | The home folder to read from. Defaults to the user's own; tests pass a made-up one; empty turns reading off. |
| `repos` | in | yes | Known repos, each with a name and a folder. |
| `id` | out | yes | The agent's own conversation id. |
| `agent` | out | yes | `claude-code`, `codex`, `antigravity`, and so on. |
| `cwd` | out | no | The working folder. Missing when only notes remain. |
| `title` | out | yes | The name, or else the first question, or else a fixed "untitled" label. |
| `updated` | out | yes | Time of the last change. |
| `status` | out | yes | `waiting`, `busy`, `idle`, `closed`, or `unknown`. `closed` needs a source that lists everything open. |
| `repo` | out | no | Empty when the conversation is outside every known repo. |
| `notes` | out | no | Used by O1. |
| `unread` | out | yes | Agents whose index exists but could not be read. Empty when all is well. |

## How it works

1. Run every reader at once → conversations, plus the names of readers that failed.
2. Ask for live state → add it to the conversations with the same id. Add any live conversation the index does not have yet.
3. Read the notes in each repo → merge by id, and place each conversation (M4).
4. Sort (M6) and show. Keep the result for a few seconds, so several pages asking at once cause one read.

### Where each agent keeps its index

Checked on macOS in January 2027. None of these formats is documented as stable, so check them again before building.

| Agent | Index | Leave out |
| --- | --- | --- |
| Claude Code | `~/.claude/projects/<folder>/<id>.jsonl`, one file per conversation. The folder is in `cwd` near the start; the newest `customTitle` or `aiTitle` is near the end. | Conversations archived in the desktop app: `isArchived` in `~/Library/Application Support/Claude/claude-code-sessions/**/local_*.json`, matched by `cliSessionId`. |
| Claude Code, live state | `claude agents --json` | — |
| Codex | Table `threads` in `~/.codex/state_<n>.sqlite`; use the highest number. Prefer `name` over `title`. | `archived = 1`, an empty `preview`, and a `source` that starts with `{"subagent"`. |
| Antigravity | Table `conversation_summaries` in `~/.gemini/antigravity/conversation_summaries.db`, and the same under `antigravity-cli/`. The two overlap, so keep the newer row. | `non_top_level = 1` |
| Antigravity IDE | Key `antigravityUnifiedStateSync.trajectorySummaries` in `~/Library/Application Support/Antigravity IDE/User/globalStorage/state.vscdb`: Base64 around Protocol Buffers, with a second Base64 layer inside. | — |

### Notes (O1)

One Markdown file per conversation at `.orbit/sessions/<id>.md` in the repo, or another ignored folder the project prefers. New notes go at the end:

```markdown
---
session: 0b8f
agent: claude-code
title: Garden paths
---

## C-001 Use gravel for the paths

- Time: 2027-01-01 10:20
- Context: Sand washed away in the rain.
- Decided: Gravel, because it drains.
- Done: Two bags bought.
- Open: The width is not settled.
- Next: Measure the gate.
```

Only the heading is required. The agent writes a note when it makes a decision that affects later work, finishes something that can be checked, gets stuck or needs the user, or hands over. Put that rule where the agent reads it, such as `AGENTS.md`, and give it a command that fills in the number, the time, and the id.

## Safety boundaries

- **S1 — Read-only**: The agents' files are opened read-only, and databases in read-only mode. The tracker never changes, moves, or locks them for writing.
- **S2 — Only what the list needs**: Readers return the title, folder, time, and state. Message text is not stored or shown, except the first question when there is no title, cut to a short length.
- **S3 — Stays on this computer**: The list is served only to this computer and sent nowhere, because titles and folders can be private.
- **S4 — One broken reader breaks nothing else**: A format change empties only that agent's rows, and the page names the agent. An agent that is not installed is not an error.
- **S5 — Notes stay out of Git**: The ignore rule exists before the first note is written.

## Cases

Cases are the acceptance test for any language. Each one names the feature or boundary it covers, gives an exact input, and states a result that can be checked. Every case uses a made-up home folder.

### C01 — Closed conversations from every agent (M1, M2, S1)

Input:

```text
Claude Code, Codex, and Antigravity each have one closed conversation in /work/pond.
Nothing is running.
```

Expected:

- Three rows with the same fields, one for each agent.
- The content of every agent file is the same before and after.

### C02 — Three sources, one row (M3, O1)

Input:

```text
index: id aaa, title "Paths"
live:  id aaa, busy
notes: id aaa, C-001 "Use gravel", C-002 "Gravel bought" with Next: "Measure the gate"
```

Expected:

- One row: busy, with the next step "Measure the gate".
- Opening it shows C-001, then C-002.

### C03 — Which repo (M4)

Input:

```text
repos: /work/garden, /work/garden/pond
a: cwd /work/garden/pond/src
b: cwd /work/garden/pond, notes in /work/garden
c: cwd /elsewhere
d: cwd /work/garden-old
```

Expected:

- `a` is in pond, and `b` is in garden only.
- `c` and `d` are outside every repo.

### C04 — State and order (M5, M6)

Input:

```text
p: Claude Code, in the index, not in the live list, updated today
q: Codex, no state available, updated yesterday
r: Claude Code, live, idle, updated last week
s: Claude Code, live, waiting, updated last week
t: Antigravity, index says running, last updated two days ago
```

Expected:

- Order: s, r, p, q, t.
- `p` is `closed`; `q` and `t` are `unknown`. None of the three shows a state.

### C05 — Left out (M7)

Input:

```text
One normal, one archived, and one subagent conversation in Codex.
One archived conversation in the Claude desktop app.
```

Expected:

- Only the normal one is listed.

### C06 — Long files and titles (M1, S2)

Input:

```text
x: a 300 MB transcript, renamed "Old" and later "New"
y: no name; the first message is a <system-reminder> block followed by "Count the fish"
```

Expected:

- `x` is titled "New", and only the start and end of the file are read.
- `y` is titled "Count the fish".
- No other message text is in the output.

### C07 — A format changed (S4)

Input:

```text
The Codex database no longer has the table "threads". Claude Code is fine. Antigravity is not installed.
```

Expected:

- Claude Code rows are listed.
- `unread` is `codex`, and the page says so. Antigravity is not mentioned.

### C08 — Search and filter (M8)

Input:

```text
Search "pond", then also choose the agent Codex.
```

Expected:

- First, rows with "pond" in the title or repo. Then only the Codex ones among them.
- Each row shows its agent and repo as tags.

### C09 — First note in a repo (O1, S5)

Input:

```text
A Git repo with no notes folder. Write one note from a subfolder, then one from a worktree.
```

Expected:

- Both notes are in the main repo's folder.
- `git status` shows nothing new.

### C10 — Another site asks for the list (S3)

Input:

```text
A request from another computer, and a request with the Origin header of another site.
```

Expected:

- The first cannot connect, and the second is refused.

## Watchouts

- **Only running conversations show up**: the list was built from live state alone → read each agent's index first, and treat live state as an extra.
- **A conversation is "running" for days**: the agent stopped without updating its index → believe a stored state only when it changed recently, such as within an hour.
- **The same title several times**: usually forks or imports with different ids → keep them apart, and let the time and agent tell them apart.
- **Old conversations disappear**: some agents delete old transcripts on their own → only notes last, so put decisions that matter in the repo's documents.
- **Agents forget to write notes**: most rows have no next step → make the command short and the rule specific, and keep the list useful without notes.
- **The list buries everything else**: there are soon dozens of rows → give it its own page rather than a section on an overview.

## Implementations

| Language | Location | Optional features | Cases passed |
| --- | --- | --- | --- |
| None yet | — | — | — |

## Field Notes

- `2027-01-01`: Orbit first listed only what `claude agents` reported, so closed conversations and every other agent were missing. Reading the indexes fixed both.
- `2027-01-01`: Orbit first put the list at the top of its overview, where it pushed the day's work down. It now has its own page.

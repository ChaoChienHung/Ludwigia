# Decomposition Criteria

Where this file conflicts with `SKILL.md`, follow `SKILL.md`.

## Explore first, then split the implementation

When you do not know the codebase yet, the first nodes are usually read-only exploration: find the entry points, existing components, affected call sites, and relevant rules. Split the implementation only after the results are back and the main agent has confirmed them. Dispatching implementation before seeing the terrain usually ends with each subagent inventing its own approach and the pieces clashing at integration.

Exploration nodes can run in parallel freely (they write nothing, so they cannot conflict); only implementation nodes need a strict file scope.

## Granularity

A good node roughly meets these:

- **One subagent can finish it in one go**, without coming back to ask the main agent.
- **Its result can be verified on its own**: it has its own completion conditions and can be judged before other nodes finish.
- **Its file scope can be stated** in a few paths. If it cannot, the boundary is usually wrong.

Signs of too fine: the brief is longer than the code to change, or verifying takes longer than doing it. Merge the nodes or do it yourself.

Signs of too coarse: more than five or six completion conditions, a scope across several unrelated modules, or subagents often reporting "half done". Split again.

## When to do it yourself

The main agent does it when it is:

- A small change that a few tool calls finish
- A seam between nodes: shared types or interfaces, settings, indexes, routing tables, doc maps
- A decision that needs the context of the whole conversation
- A node that still fails after two returns, where the real problem is the brief or the split

"One writer per set of files" applies here too: files you are editing must not be in any subagent's scope at the same time.

## Conditions for running in parallel

Two nodes may be dispatched together only if all of these hold:

1. Neither depends on the other's result
2. Their writable scopes do not overlap
3. They share no resource that would interfere (the same dev server port, database, build output directory, or lock file)

If unsure about 3, run them in sequence. The time saved is usually less than the cost of cleaning up one conflict.

## Choosing models

- **Read-only exploration, inventory, formatting**: a cheaper, faster model is enough.
- **Ordinary implementation**: a mid-tier model.
- **Design judgment, hard debugging, cross-module integration**: the strongest model, or the main agent itself.
- **Independent review**: preferably a model that did not write the code, so the same blind spot is not repeated.

If the environment cannot choose a model, skip this section and split as usual.

## Common splits

**Large refactor**: explore (find all call sites) → main agent defines the new interface → implementation nodes per module (each with its own scope) → main agent integrates and runs the final gate.

**New feature across frontend and backend**: explore (existing components, API conventions) → main agent defines the interface contract → backend and frontend nodes in parallel (scopes do not overlap; the contract keeps them aligned) → main agent wires them together and verifies end to end.

**Many similar changes** (such as the same change across dozens of files): main agent changes one as a sample and verifies it → batches split by directory run in parallel, with the sample diff in each brief → spot-check batch by batch.

**Research or documentation**: one read-only node per subtopic in parallel → main agent compares and resolves contradictions → main agent writes the final document itself (synthesis is not delegated).

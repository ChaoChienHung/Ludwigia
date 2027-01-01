# Pattern lookup

Start from the symptom, try the simple fix, and use the pattern only when the simple fix is not enough. In languages with first-class functions, most of these are a function or a table of functions, not a class hierarchy.

| Symptom | Simple fix first | Pattern | Do not use when |
| --- | --- | --- | --- |
| The same task is done in several interchangeable ways | One function with a parameter | **Strategy**: one interface, one object or function per way | Callers still need to know which one is used |
| Same steps in the same order, a few steps differ | Extract the shared steps | **Template Method**: fixed flow, steps passed in | The order differs too |
| Behavior depends on a stage, with rules for moving between stages | A table of allowed moves | **State** | There are only two stages |
| One outside service has a different shape | Convert at the call site | **Adapter** | It is used once |
| Callers must call several parts in the right order | One helper function | **Facade** | It only forwards every call |
| Storage queries are scattered | Move them into one module | **Repository** | It wraps some queries while others go around it |
| Actions must be queued, resent, undone or logged | A list of plain records | **Command** | The action runs at once and is forgotten |
| Several parts react to a change | Call them directly | **Observer** | There is one listener, or order matters |
| A call needs logging, caching or access control around it | A wrapper function | **Decorator** or **Proxy** | The wrapper changes what the call means |
| A request passes through checks that may stop it | A list of functions run in order | **Chain of Responsibility** | Every check always runs |
| The kind of object to create is decided at run time | A table from name to constructor | **Factory** | There is one kind |
| Building an object needs many optional parts | Named or optional arguments | **Builder** | The language has named arguments |
| Groups and single items are treated alike | A recursive function | **Composite** | There is no nesting |
| Tests cannot replace a dependency | Pass it as an argument | **Dependency injection** | The dependency is pure and fast |

## Easily confused

- **Strategy and Template Method**: Strategy replaces the whole method; Template Method keeps the flow and replaces steps.
- **Strategy and State**: a caller picks a strategy; a state moves to the next one by its own rules.
- **Adapter, Decorator and Proxy**: Adapter changes the interface; Decorator keeps it and adds behavior; Proxy keeps it and controls access.
- **Facade and Adapter**: Facade simplifies many parts; Adapter converts one.

## A fixed set of kinds

Checking `type` in many places is often fine. When the kinds rarely change but operations are added often, a tagged union with exhaustive checks is easier than one class per kind. When kinds are added often and the operations are fixed, one object per kind is easier. Look at the history to see which one happens.

## Singleton

Prefer a module-level value or passing the object in. Hidden global state makes tests affect each other.

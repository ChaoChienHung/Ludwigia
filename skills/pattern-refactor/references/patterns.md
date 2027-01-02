# Pattern lookup

The 23 Gang of Four (GoF) patterns below cover object creation, structure and behavior. Use the symptom to shortlist candidates. A function, a table or an existing library often solves the problem. Require a concrete change that becomes easier before adding a new abstraction.

## Creational patterns (5)

| Pattern | Evidence and example | Try first | Cost or reason to skip |
| --- | --- | --- | --- |
| **Factory Method** | A shared workflow delegates one creation step to a subtype. Each importer overrides how it creates a reader. | Pass a constructor or use a name-to-constructor table. | Subclasses add little when only a configuration value changes. |
| **Abstract Factory** | Several products must match. A platform selects a compatible window, menu and dialog together. | Pass one bundle of factories. | Every new product type changes every family. Skip for a single product. |
| **Builder** | Construction requires ordered steps or several representations. The same report steps produce HTML and plain text. | Use named arguments or a configuration record. | A mutable builder can expose half-built objects. Skip if one call validates everything. |
| **Prototype** | Instances start from expensive, configured examples. Copy a drawing stencil and customize its shape. | Use a copy constructor or immutable update. | Establish which nested objects are shared. Avoid cloning live connections or handles. |
| **Singleton** | Exactly one instance must exist in a defined scope, and consumers need a common access point. | Construct once at startup and pass it to consumers. | Shared state leaks across tests and tenants. A process-local instance cannot enforce a distributed invariant. |

## Structural patterns (7)

| Pattern | Evidence and example | Try first | Cost or reason to skip |
| --- | --- | --- | --- |
| **Adapter** | Existing interfaces disagree. Translate each vendor's payload and response into the application's message format. | Convert at the call site. | A wrapper for a single trivial conversion may hide more than it clarifies. |
| **Bridge** | Two dimensions change independently. Report types and output devices otherwise need every pair of subclasses. | Pass a renderer function. | Avoid two hierarchies if only one dimension varies. |
| **Composite** | A leaf and a group support the same operation. Measure individual shapes and nested drawings uniformly. | Recurse over a tagged tree. | A common interface becomes awkward when most operations only apply to containers. |
| **Decorator** | Optional behaviors stack around the same interface. Wrap a stream in buffering and compression. | Use a small wrapper function. | Order changes results. Test the supported combinations and avoid deep wrapper stacks. |
| **Facade** | Many callers repeat a required sequence. An export entry point validates, renders and writes a document. | Extract a coordinating function. | A pass-through layer buys little. Keep unrelated workflows separate. |
| **Flyweight** | Profiling shows many objects duplicate immutable state. Share glyph outlines and retain positions per occurrence. | Intern immutable values or reuse a bounded cache. | Key management and retention can cost more than duplication. Measure memory first. |
| **Proxy** | Callers need the same interface while access is controlled. A remote image proxy fetches its data on demand. | Wrap access in one function. | Hidden I/O, authorization and latency surprises need explicit contracts. |

## Behavioral patterns (11)

| Pattern | Evidence and example | Try first | Cost or reason to skip |
| --- | --- | --- | --- |
| **Chain of Responsibility** | Each handler may resolve or forward a request. Route support requests through escalating levels. | Loop through ordered checks with early returns. | Order and unhandled requests must be explicit. A fixed pipeline may be clearer. |
| **Command** | Requests need a lifetime beyond a call. Queue an edit, log it or undo it later. | Store plain action records with a dispatcher. | Retries need idempotency. Avoid command objects for immediate one-off calls. |
| **Interpreter** | A small grammar is stable and expressions recur. Evaluate saved filters built from comparison and boolean expressions. | Use a restricted parser and a small expression tree. | Use a parser library for a growing language. Never evaluate untrusted source directly. |
| **Iterator** | Traversal should hide storage details. Read paginated records as one sequence. | Use the language's generator or iterable protocol. | Avoid implicit network calls or unclear resource ownership. |
| **Mediator** | Components know too much about each other. A dialog coordinates selection, preview and submit controls. | Lift coordination into a parent component. | A single coordinator can accumulate unrelated rules. Split by workflow. |
| **Memento** | An owner must restore private state. Capture a document snapshot before a reversible edit. | Keep immutable versions or a bounded snapshot stack. | Large snapshots and sensitive data need retention limits. External side effects need separate handling. |
| **Observer** | Independent subscribers react to one event. A save refreshes a preview and updates a counter. | Call known listeners directly. | Test unsubscribe and error handling. Use explicit sequencing if listeners depend on each other. |
| **State** | Behavior and legal transitions depend on a lifecycle. A submitted order accepts different actions from a draft. | Use a transition table with guards. | Two flags or a bounded retry loop rarely justify state classes. |
| **Strategy** | Different algorithms satisfy one contract. Select a ranking scorer or toxicity detector at startup. | Pass a callable or a table of functions. | If callers still branch on the chosen algorithm, check the contract for leaks. |
| **Template Method** | A base algorithm fixes step order while subclasses override selected steps. An importer always reads, validates and stores. | Extract a function with callbacks. | Inheritance couples every subclass to step order. Use separate strategies when the entire algorithm changes. |
| **Visitor** | A stable set of element types needs new operations. Add formatting and linting passes over the same syntax tree. | Use exhaustive matching on a tagged union. | Adding an element type changes every visitor. Avoid when element types change frequently. |

## Choosing between close matches

- **Factory Method and Abstract Factory** differ in the extension point. Look for a creation hook in a workflow versus a family of compatible products. A constructor registry alone is a simple factory.
- **Strategy and State** both delegate behavior. Inspect who chooses the implementation. A caller chooses a strategy. Lifecycle transitions choose a state.
- **Adapter and Bridge** address different pressures. An adapter reconciles existing interfaces. A bridge lets two dimensions evolve independently.
- **Decorator and Proxy** preserve an interface. A decorator adds composable behavior. A proxy controls access.
- **Command and Memento** can work together. A command records the requested change. A memento captures what must be restored.
- **Mediator and Observer** differ in ownership. A mediator owns interaction rules. Observers independently subscribe to notifications.

## Useful techniques outside the GoF catalog

- **Dependency injection** supplies dependencies at the boundary. Pass a clock, detector or writer directly when tests need a substitute.
- **Repository** centralizes storage queries for a domain. Move every caller of the same rule together. Keep a simple row mapper when only conversion is duplicated.
- **Registry** ties a name to a handler and its configuration. Derive supported names from the registry to avoid maintaining a second list.

## Worked decision

A comment checker has three interchangeable detectors. The rewrite loop needs one function returning labels. Choose a Strategy at startup and inject it into the loop. A failed detection must stop the operation. A fixed rewrite budget belongs in a bounded loop. State objects become worth considering only if independent transitions such as pause, resume and human review appear.

Verify each detector with the same inputs. Check the last permitted rewrite, failure during rechecking and the absence of any success output after an error. Adding a fourth detector should leave the loop unchanged.

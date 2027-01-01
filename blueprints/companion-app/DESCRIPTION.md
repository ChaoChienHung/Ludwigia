---
id: companion-app
title: "Companion App"
when: "The main program and its data live on a computer, and the owner also wants to use it on a phone while the computer is off"
status: draft
tags: [mobile, local-first, sync]
created: 2027-01-01
updated: 2027-01-01
---

# Companion App

The computer holds the main copy. The phone carries its own copy and works alone, and the two exchange changes when they can reach each other. This style is often called local-first.

It is made of two components that can be built and tested separately:

- **Device Store** makes the phone independent: it keeps the data, answers the pages, and records every change.
- **Computer Sync** exchanges those changes with the computer. Without it, the phone still works.

## Scope

- **Does**: Lets one owner use the same data on a computer and a phone, with no cloud account.
- **Does not**: Let several people edit together, sync two phones with each other, or sync while the app is closed. It also does not decide what the app's pages look like.

## Features

Every implementation provides all Mandatory features. Optional features are off by default, and a project turns on only what its users need.

### Mandatory

| ID | Feature | Expected behavior |
| --- | --- | --- |
| M1 | Starts alone | A new install opens, accepts a file, and can be used, with no computer ever reached. |
| M2 | Same rules on both sides | The phone and the computer check, merge, and calculate with the same code. |
| M3 | Changes kept as a list | Each change on the phone is stored with its state before and after, in the same save as the change itself, until the computer confirms it. |
| M4 | Sync when reachable | The phone contacts the computer, sends its list, and receives the result. Being unreachable is normal and blocks nothing. |
| M5 | First sync joins both sides | Anything that exists only on the phone is sent before the computer's copy replaces the phone's. |
| M6 | Clear limits | Something only the computer can do says so, instead of failing. |
| M7 | Updates keep the data | A newer version reads data saved by the older one, with the computer off. |

### Optional

| ID | Feature | Enable when | Expected behavior |
| --- | --- | --- | --- |
| O1 | Pairing | Other people can reach the computer's address. | The computer shows a one-time code and the phone scans it. An unpaired device can read and write nothing. |
| O2 | Find the computer nearby | Typing an address is a real obstacle. | On the same Wi-Fi, the phone lists paired computers that answer. |
| O3 | Exchange by file | Some networks block both devices from meeting. | The phone exports its list, and the computer imports it under the same rules as a sync. |

## Interface

| Name | Direction | Required | Meaning |
| --- | --- | --- | --- |
| `snapshot()` | store → pages | yes | Everything the pages show: the last copy plus changes not yet sent. |
| `record(change)` | pages → store | yes | Saves one change with `before` and `after`. |
| `import(file)`, `export()` | pages ↔ store | yes | Checked files in and out. |
| `pending()` | store → sync | yes | One batch of unsent changes with a fixed `batch_id`. |
| `replace(reply)` | sync → store | yes | Saves the computer's reply and removes that batch, in one save. |
| `address` | in | for sync | Where the computer is. Kept only on the phone. |
| `exchange(batch)` | sync → computer | for sync | Sends `batch_id`, `version`, and changes. Returns the merged copy. |
| `status` | out | yes | Number unsent, time of the last sync, and what went wrong. |

## How it works

```text
pages → one data entry → Device Store ⇄ Computer Sync ⇄ computer → main data
             └ on the computer's own pages: → computer
```

1. Pages use one data entry and never ask where they are running → the phone and the computer share the same pages.
2. Device Store saves the change and adds it to the list → the page updates at once.
3. Computer Sync takes one batch and sends it → the computer merges it in a single save and remembers `batch_id`.
4. The reply replaces the phone's copy → changes made during the sync are applied on top.

Design patterns used, and the problem each one solves:

| Pattern | Where | Problem solved |
| --- | --- | --- |
| Strategy | The data entry: phone or computer | Pages contain no "if on phone" checks. |
| Repository | Device Store | Pages do not depend on how the data is saved. |
| Outbox | The list of unsent changes | A crash cannot keep a change but lose its record. |
| Idempotent receiver | `batch_id` on the computer | A repeated batch is applied once. |
| Adapter | How a request is sent | Tests, a browser, and a phone app each send requests differently. |

## Safety boundaries

- **S1 — Nothing is lost silently**: If something exists only on the phone and cannot be sent, the sync stops, changes nothing, and says what to do.
- **S2 — All or nothing**: A batch is saved completely or not at all, on both sides.
- **S3 — Encrypted connection only**: Data is sent only over an encrypted connection, to the address the owner entered. Redirects are not followed.
- **S4 — The computer stays closed**: Supporting the phone opens only the sync entry. Existing checks against other websites stay as strict as before.
- **S5 — Files are data**: An imported file is checked before saving and shown as text. It cannot run code or contact another server.

## Cases

Cases are the acceptance test for any language. Each one names the feature or boundary it covers, gives an exact input, and states a result that can be checked.

### C01 — New phone, no computer (M1, M6)

Input:

```text
New install, network off. Import a file with cards a and b. Review a. Close and reopen. Then open a computer-only function.
```

Expected:

- Both cards are there, and the review of a is kept.
- The computer-only function says to use the computer.

### C02 — Both sides changed the same item (M2, M3)

Input:

```text
Last sync: a is at step 1. Phone moves a to step 2. Computer moves a to step 3. Sync.
```

Expected:

- Both sides end with the same value, chosen by the project's written merge rule.
- Both changes are in the history.

### C03 — Reply lost (M3, M4, S2)

Input:

```text
Phone sends batch x with 2 changes. The computer saves it, and the connection drops before the reply. The phone syncs again.
```

Expected:

- The second request carries the same `batch_id`, and the computer's history gains 2 entries, not 4.
- The phone stays usable in between.

### C04 — First sync with data on both sides (M5)

Input:

```text
Phone: a (old text), b. Computer: a (new text), c. First sync.
```

Expected:

- Both sides hold a (new text), b, and c.

### C05 — Something cannot be sent (S1)

Input:

```text
The sync supports cards only. The phone holds 3 questions the computer does not have. First sync.
```

Expected:

- Nothing changes on either side. The message gives the number 3 and the next step.

### C06 — Update with the computer off (M7)

Input:

```text
Version 1 saved data in format 1 and has 1 unsent change. Install version 2, which uses format 2, over it. Network off.
```

Expected:

- All data is shown, and the unsent change is still waiting.

### C07 — Wrong addresses (S3)

Input:

```text
http://laptop.example, https://user:pass@laptop.example, and an https address that redirects to another host
```

Expected:

- The first two are refused when entered. The third fails without sending data to the other host.

### C08 — Another website calls the computer (S4)

Input:

```text
A page on another site sends a sync request to the computer.
```

Expected:

- The request is refused, exactly as before the phone was supported.

### C09 — Hostile file (S5)

Input:

```text
Import a card whose text is <img src=x onerror=alert(1)> and whose link is javascript:alert(1)
```

Expected:

- The text is shown as written, the link is not clickable, and nothing runs.

### C10 — Unpaired device (O1)

Input:

```text
A device without a pairing key, then one using an expired code, sends a sync request.
```

Expected:

- Both are refused and receive no data.

### C11 — Same Wi-Fi (O2)

Input:

```text
One paired computer and one unknown computer answer on the same network.
```

Expected:

- The paired one is offered for sync. The unknown one is not synced automatically.

### C12 — File instead of network (O3)

Input:

```text
Export 2 unsent changes, import the file on the computer twice, then sync normally.
```

Expected:

- The computer has each change once.

## Watchouts

- **Uninstalling deletes the data** → say so before the first use, and install updates over the old version.
- **The signing key changes or is lost** → the phone refuses to update over the old version. Keep one key, back it up, and keep it out of Git. Moving from a test key to the real one needs a sync and a reinstall.
- **The phone web page and the app side by side** → each has its own copy. Tell users to pick one.
- **Web features missing inside an app** → downloads, speech, and some permissions may not work in an embedded browser. Test on a real phone.
- **Requests from an app page** → the computer sees them as coming from another website. Send them through the phone's own network code instead of loosening the check.
- **Pointing the phone at a different computer** → its copy would be replaced. Give each library an identity, and compare it before syncing.

## Implementations

| Language | Location | Optional features | Cases passed |
| --- | --- | --- | --- |
| None yet | — | — | — |

## Field Notes

- `2027-01-01`: Noema is the first app built this way (Capacitor around its existing React pages). Checked in a browser, not yet on a phone: C01, C04, and C05.
- `2027-01-01`: Noema keeps both components in one file and does not yet meet C06: after a format change, the synced copy must be downloaded again.

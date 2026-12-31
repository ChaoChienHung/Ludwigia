---
id: unlock
title: "Unlock"
when: "One person keeps private content in an app and wants a password before it opens"
status: draft
tags: [password, lock, privacy, encryption]
created: 2026-12-31
updated: 2026-12-31
---

# Unlock

Asks for one password before an app opens. There are no accounts and no names: whoever knows the password is the owner. For several people with separate content, use [Login](../login/DESCRIPTION.md).

## Scope

- **Does**: Sets one password, checks it, locks again, slows down guessing, and recovers from a forgotten password. Optionally encrypts content.
- **Does not**: Tell people apart, send mail, or decide who can reach the server. Network access belongs to the host project.

To choose between no lock, Unlock, and Login, see [Which one to choose](../login/DESCRIPTION.md#which-one-to-choose).

## Features

Every implementation provides all Mandatory features. Optional features are off by default, and a project turns on only what its users need.

### Mandatory

| ID | Feature | Expected behavior |
| --- | --- | --- |
| M1 | One password | The page asks for a password and nothing else, on every device. While no password is set, it offers setup on the server's own computer. |
| M2 | Passwords are never stored | Only a salted, deliberately slow hash is saved. New passwords have a minimum length. |
| M3 | Sessions end | A session ends on lock, after `idle_minutes` without use, and after `max_days` at most. |
| M4 | Change the password | Requires the current password and ends every other session. |
| M5 | Guessing is slow | After `max_attempts` wrong passwords, unlocking waits, and the wait grows. The page says how long. Existing sessions keep working. |
| M6 | Every request is checked | All private routes require a session on the server. Hiding a page is not enough. |

### Optional

| ID | Feature | Enable when | Expected behavior |
| --- | --- | --- | --- |
| O1 | Encrypted content | A copied file must stay unreadable. | Content is encrypted with a random data key. The password unlocks that key, so changing the password does not re-encrypt the content. |
| O2 | Recovery code | Always, unless the owner can reset the password on the server. Required with O1. | Setup shows one long code to keep offline. It sets a new password once, then is replaced. |
| O3 | Device unlock | The owner opens the app many times a day on a phone. | Face ID, a fingerprint, or the device passcode opens the app. The password still works. |
| O4 | Lock when away | Other people may pick up the device. | The app covers its content when it goes to the background, and asks again after `lock_minutes`. |

## Interface

| Name | Direction | Required | Meaning |
| --- | --- | --- | --- |
| `password` | in | yes | Compared with the stored hash. Any character is allowed, and it is never trimmed. |
| `idle_minutes`, `max_days` | in | no | Session limits. The project sets defaults that suit its content. |
| `lock_minutes` | in | O4 | Time in the background before the password is needed again. |
| `max_attempts` | in | no | Wrong passwords allowed before waiting. Default 5. |
| `session` | out | yes | A random value in a cookie that page scripts cannot read. Only its hash is stored. |
| `recovery_code` | out | O2 | Shown once, at setup and after each use. |
| `error` | out | no | `wrong_password`, `wait` with seconds, `session_ended`, `already_set_up`, `code_invalid`, or a problem with what was typed, such as `password_short`. |

## How it works

1. Set up: no password exists → the page on the server's own computer sets it → setup closes for good.
2. Unlock: check the wait → check the password → new session.
3. Use: each request brings the session → the server checks it → content is read or written.
4. With O1: the password and the recovery code each unlock their own copy of the data key. The unlocked key stays in memory for the session and is never written to disk.
5. Lock: the lock button, time away, a limit, or a password change removes the session, and the unlocked key with it. Nothing about the owner stays on the device.

## Safety boundaries

- **S1 — Secrets stay out of the output**: Passwords, codes, sessions, and keys never appear in a log, an error, a URL, or an export.
- **S2 — Other websites cannot act for the user**: A change sent from another site is refused, even when the browser attaches the session.
- **S3 — No quiet data loss**: With O1, a lost password and a lost recovery code mean the content is gone. Setup says so, and does not finish until the user confirms the code is saved.
- **S4 — No default password**: The app never ships with a known password, and never opens when the session is missing or invalid. The first password can only be set on the server's own computer.

## Cases

Cases are the acceptance test for any language. Each one names the feature or boundary it covers, gives an exact input, and states a result that can be checked.

### C01 — One password (M1, S4)

Input:

```text
Empty storage. Open the app on another computer, then on the server's own computer. Set the password there, lock, then try to set a password again.
```

Expected:

- The other computer cannot set the first password, and before setup no password opens the app.
- After locking, the page asks only for the password.
- The second setup is refused.

### C02 — What is on disk (M2, S1)

Input:

```text
Set the password `pond-north-7421`, open the app, then search the storage, the logs, and an export for that text and for the session value.
```

Expected:

- Neither is found anywhere.
- Hashing the same password twice gives different results.

### C03 — Sessions end (M3, M6)

Input:

```text
idle_minutes: 30. Open the app, then request a private route after 29 idle minutes, and again after 31 more.
Request the same route with no session.
```

Expected:

- The first request works. The second returns `session_ended`.
- The request with no session is refused by the server.

### C04 — Password change (M4)

Input:

```text
Open the app on a phone and a computer. Change the password on the computer.
```

Expected:

- The computer stays open. The phone's next request returns `session_ended`.
- The old password no longer works, and a wrong current password changes nothing.

### C05 — Guessing (M5)

Input:

```text
max_attempts: 5. Send 5 wrong passwords, then the right one. Send 20 wrong passwords at the same moment.
```

Expected:

- The right password is refused with `wait` and a number of seconds. A session opened earlier still works.
- After the wait, one more wrong password starts a longer wait.
- Of the 20, only 5 are checked.

### C06 — A stolen file (O1)

Input:

```text
Save the text `the gate faces south`, stop the app, and copy its storage to another computer.
```

Expected:

- The text is not found in the copy.
- After a password change, the stored encrypted content is byte for byte the same, and the text still opens.

### C07 — Forgotten password (O2, S3)

Input:

```text
O1 and O2 on. Try to finish setup without confirming the code. Confirm it, save an item, then use the code to set a new password. Use the same code again.
```

Expected:

- Setup does not finish until the code is confirmed.
- The item opens with the new password, and a new code is shown.
- The second use returns `code_invalid`.

### C08 — Request from another website (S2)

Input:

```text
The app is open. A page on another address sends a form that deletes an item.
```

Expected:

- The server refuses it, and the item is still there.

### C09 — A new device (M1)

Input:

```text
Continue C01. Open the app on a second device, unlock it, lock it, and look at the device's storage.
```

Expected:

- The page asks only for the password and never offers setup.
- The device's storage is empty.

### C10 — Device unlock and time away (O3, O4)

Input:

```text
lock_minutes: 1. Switch to another app for 2 minutes, come back, and cancel Face ID.
```

Expected:

- The app switcher shows a cover, not the content.
- After cancelling, the content stays hidden and the password field is offered.

## Watchouts

- **A lock mistaken for encryption**: people assume a password protects the file → say on the settings page whether the content is encrypted, and use O1 when the file may be copied or backed up elsewhere.
- **The password used directly as the key**: changing it means re-encrypting everything, and a crash halfway mixes two keys → keep a separate data key, as in O1.
- **A short PIN with encryption**: whoever copies the file can try every PIN offline → use a real password for O1, and let O3 handle quick opening.
- **Locking only the page**: content already on the screen stays in the browser → clear it before calling `lock`.
- **The lock as a network guard**: it also stops other websites from sending requests → check where requests come from before removing it later.
- **Offline use**: content kept on a phone is outside the server's checks → decide what may be stored there, and encrypt it when O1 is on.
- **Changing only one copy**: `auth_core.py`, `auth_http.py`, `aes_gcm.py`, `core_cases.py`, `page.ts`, and `page.css` are the same in Login and Unlock, so each folder works alone → change both together; a test checks that they match.

## Implementations

| Language | Location | Optional features | Cases passed |
| --- | --- | --- | --- |
| Python 3.9+, standard library only; O1 needs a cipher, and [aes_gcm.py](implementations/python/aes_gcm.py) uses the `cryptography` package | [implementations/python/](implementations/python/unlock.py) | O1, O2 | 9 of 10; C10 belongs to the page |
| TypeScript page, no framework; talks to the Python version | [implementations/typescript/](implementations/typescript/unlock.ts) | O1, O2, O4 | C01, C05, C07, and C09 walked through in a browser. C10 only simulated; Face ID (O3) is not built |

### Adding it to a project

1. Create `Unlock(path, ...)` once, and send every path under `/unlock/` to `UnlockWeb.handle`.
2. Call `UnlockWeb.guard` at the start of every other private route.
3. List every address the app is opened by in `hosts`, and give each app on the same computer its own `cookie`.
4. If the project already has a password, pass `old_hash` and call `adopt` with the stored hash. The owner keeps the password, and the hash is replaced at the next unlock.

## Field Notes

- `2026-12-31`: Vellichor derives its encryption key straight from the password, so changing the password re-encrypts every entry. Its sessions did not expire.
- `2026-12-31`: Vellichor's vault held an empty test account beside the real one. Moving tests to their own database left a single owner, which is what Unlock is for.

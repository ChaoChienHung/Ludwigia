---
id: login
title: "Login"
when: "Several people use one app, and each must see only their own content"
status: draft
tags: [login, accounts, password, encryption]
created: 2026-12-31
updated: 2026-12-31
---

# Login

Asks who is opening the app. Every account has a name and a password, and each device remembers the name last used, so a returning person types only the password. For an app with a single owner, use [Unlock](../unlock/DESCRIPTION.md) instead.

## Scope

- **Does**: Creates accounts, checks passwords, keeps and ends sessions, slows down guessing, and helps people who forgot their password. Optionally encrypts content.
- **Does not**: Decide who can reach the server, manage roles or teams, or sign in through another company. Network access belongs to the host project. Covering the screen and Face ID belong to Unlock.

### Which one to choose

Start with what would go wrong, and stop at the first row that fits.

| Situation | Setup | Example |
| --- | --- | --- |
| One person, and nobody would be hurt if someone at the unlocked device read it | Neither. Limit which devices can connect. | Flashcards, study notes |
| One person, private content, and the file itself is kept safe | [Unlock](../unlock/DESCRIPTION.md) | A money ledger |
| One person, and a stolen copy of the file must stay unreadable | [Unlock](../unlock/DESCRIPTION.md) with O1 | A diary |
| Several people who must not see each other's content | Login with O3, and O1 if needed | A shared or public server |

An app can move from Unlock to Login later and keep its password and content: open the same storage with `Login` and call `adopt('owner', name)`.

## Features

Every implementation provides all Mandatory features. Optional features are off by default, and a project turns on only what its users need.

### Mandatory

| ID | Feature | Expected behavior |
| --- | --- | --- |
| M1 | Accounts | An account is a name and a password, and the server always checks both. The page chooses what to ask for: a remembered name → password only, with a way to switch account; no remembered name → name and password; no account on the server yet → create one. The project decides whether visitors may create more. |
| M2 | Passwords are never stored | Only a salted, deliberately slow hash is saved. New passwords have a minimum length. |
| M3 | Sessions end | A session ends on sign-out, after `idle_minutes` without use, and after `max_days` at most. |
| M4 | Change the password | Requires the current password and ends every other session. |
| M5 | Guessing is slow | After `max_attempts` wrong passwords, sign-in waits, and the wait grows. The page says how long. Existing sessions keep working. |
| M6 | Every request is checked | All private routes require a session on the server. Hiding a page is not enough. |

### Optional

| ID | Feature | Enable when | Expected behavior |
| --- | --- | --- | --- |
| O1 | Encrypted content | A copied file must stay unreadable. | Content is encrypted with a random data key. The password unlocks that key, so changing the password does not re-encrypt the content. |
| O2 | Recovery code | There is no email to rely on, or O1 is on. | Setup shows one long code to keep offline. It sets a new password once, then is replaced. |
| O3 | Codes by email | The server can send mail. | A short-lived, one-time code sent to the registered address sets a new password. With O1, the recovery code is also needed. Sign-up also needs a mailed code, so it does not reveal who has an account. |

## Interface

| Name | Direction | Required | Meaning |
| --- | --- | --- | --- |
| `name` | in | yes | The email or name that identifies the account. The page fills it in when it is remembered. |
| `remembered name` | stored on the device | no | The name from the last successful sign-in, and nothing else. When it is missing, the page asks for the name. |
| `sign_up` | in | no | Whether visitors may create accounts after the first one. Off by default. |
| `can_create` | out | yes | Whether the server accepts a new account now: always before the first one, then only with `sign_up`. |
| `password` | in | yes | Compared with the stored hash. Any character is allowed, and it is never trimmed. |
| `idle_minutes`, `max_days` | in | no | Session limits. The project sets defaults that suit its content. |
| `max_attempts` | in | no | Wrong passwords allowed before waiting. Default 5. |
| `session` | out | yes | A random value in a cookie that page scripts cannot read. Only its hash is stored. |
| `recovery_code` | out | O2 | Shown once, at setup and after each use. |
| `account id` | out | yes | Who is signed in. Every stored item belongs to one. |
| `error` | out | no | `wrong_credentials`, `wait` with seconds, `session_ended`, `code_invalid`, or a problem with what was typed, such as `password_short`. |

## How it works

1. Set up: no account exists → the page on the server's own computer creates the first one → sign-up follows the project's rule.
2. Open the page: read the remembered name and `can_create` → show the password alone, the full form, or setup.
3. Sign in: find the account → check the wait → check the password → new session → the device remembers the name.
4. Use: each request brings the session → the server finds the account → only that account's content is read or written.
5. With O1: the password and the recovery code each unlock their own copy of the account's data key. The unlocked key stays in memory for the session and is never written to disk.
6. End: sign-out, a limit, or a password change removes the session, and the unlocked key with it. The device keeps the name until the user switches account.

## Safety boundaries

- **S1 — Secrets stay out of the output**: Passwords, codes, sessions, and keys never appear in a log, an error, a URL, or an export.
- **S2 — Other websites cannot act for the user**: A change sent from another site is refused, even when the browser attaches the session.
- **S3 — No quiet data loss**: With O1, a lost password and a lost recovery code mean the content is gone. Setup says so, and does not finish until the user confirms the code is saved.
- **S4 — No default password**: The app never ships with a known password, and never opens when the session is missing or invalid. The first password can only be set on the server's own computer.
- **S5 — Accounts are not revealed**: Sign-in, sign-up, and reset give the same reply, in about the same time, whether the account exists or not. Without O3, sign-up has to say that a name is taken, so open it to strangers only with O3.
- **S6 — Accounts stay apart**: No request reads or changes another account's content, even when it names that content's id.

## Cases

Cases are the acceptance test for any language. Each one names the feature or boundary it covers, gives an exact input, and states a result that can be checked.

### C01 — First account (M1, S4)

Input:

```text
Empty storage, sign_up off.
Open the app on another computer, then on the server's own computer. Create `ada` there, sign out, then try to create a second account.
```

Expected:

- The other computer cannot create the first account, and before setup no password opens the app.
- After signing out, the page shows the remembered name and asks only for a password.
- The second account is refused.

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

### C05 — Guessing (M5, S5)

Input:

```text
max_attempts: 5. Send 5 wrong passwords, then the right one. Send 20 wrong passwords at the same moment.
```

Expected:

- The right password is refused with `wait` and a number of seconds. A session opened earlier still works.
- After the wait, one more wrong password starts a longer wait.
- Of the 20, only 5 are checked.
- A name that does not exist gets the same replies and the same waits.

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

### C09 — Accounts stay apart (S6)

Input:

```text
sign_up on. `ada` saves an item. `bob` signs in and requests that item by its id.
```

Expected:

- `bob` gets "not found", and the item is unchanged.
- With O1, `bob`'s key cannot open it either.

### C10 — A new device (M1)

Input:

```text
Continue C01. Open the app on a second device, or clear the browser's storage, then sign in there and sign out.
```

Expected:

- The page asks for the name and the password. It does not offer to create an account, because one exists.
- After signing in and out, that device also asks only for the password.
- The device's storage holds the name but not the password.

### C11 — Reset by email (O3, S5)

Input:

```text
Ask for a reset for a registered address and for an unknown one. Enter a wrong code 5 times, then the right one.
```

Expected:

- Both requests get the same reply, and only the registered address receives a message.
- The right code is refused after five wrong ones, and a new request sends a new code.

## Watchouts

- **No remembered name taken as no account**: a cleared browser or a new phone would send people to sign-up → ask the server whether an account can be created; the device alone can't tell.
- **Shared devices**: a remembered name shows who uses the app → offer "forget this account" next to the switch link.
- **A lock mistaken for encryption**: people assume a password protects the file → say on the settings page whether the content is encrypted, and use O1 when the file may be copied or backed up elsewhere.
- **The password used directly as the key**: changing it means re-encrypting everything, and a crash halfway mixes two keys → keep a separate data key, as in O1.
- **Offline use**: content kept on a phone is outside the server's checks → decide what may be stored there, and encrypt it when O1 is on.
- **Changing only one copy**: `auth_core.py`, `auth_http.py`, `aes_gcm.py`, `core_cases.py`, `page.ts`, and `page.css` are the same in Login and Unlock, so each folder works alone → change both together; a test checks that they match.
- **Tests that share the real account list**: a test account ends up beside private content → give tests their own storage.

## Implementations

| Language | Location | Optional features | Cases passed |
| --- | --- | --- | --- |
| Python 3.9+, standard library only; O1 needs a cipher, and [aes_gcm.py](implementations/python/aes_gcm.py) uses the `cryptography` package | [implementations/python/](implementations/python/login.py) | O1, O2, O3 | All 11 |
| TypeScript page, no framework; talks to the Python version | [implementations/typescript/](implementations/typescript/login.ts) | O1, O2, O3 | C01, C05, C07, and C10 walked through in a browser. The mail fields of C11 have not been |

### Adding it to a project

1. Create `Login(path, ...)` once, and send every path under `/login/` to `LoginWeb.handle`.
2. Call `LoginWeb.guard` at the start of every other private route, and use the `id` it returns.
3. List every address the app is opened by in `hosts`, and give each app on the same computer its own `cookie` and `memoryKey`.
4. For accounts that already exist, pass `old_hash` and call `adopt` for each. People keep their passwords, and the hashes are replaced as they sign in.

## Field Notes

- `2026-12-31`: This started as one Blueprint with a single-owner mode. That mode only switched things off (names, sign-up, mail), so it became [Unlock](../unlock/DESCRIPTION.md).
- `2026-12-31`: PiggyNest already had email reset codes that expire, work once, and allow five tries, and it ends old sessions after a password change. It had no limit on sign-in attempts, and sign-up revealed which emails exist.
- `2026-12-31`: Mentorion falls back to a default account when nobody is signed in. That suits a single owner on a private network, but it is not a login.

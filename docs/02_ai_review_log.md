# Agentic review log, PR #3

Tool: Qoder Desktop 0.4.11 stable, commit `d9996760e3d4f61dedf1589a76f87d7001618ebf`, Electron 43.1.1, model
routing reported as `auto`. Run 2 December 2026 from 14:40 to 14:47 +0500, read-only: the review was asked to
inspect `main`..`fix/duration-feedback` and to propose findings without editing files. No file was written by
the reviewer; every change listed as fixed was written by the author afterwards.

Three perspectives were requested, security, performance and tests, plus maintainability because the diff
touches a shared module. Each finding carries the evidence that settled it, and the classification is the
author's, not the reviewer's.

| ID | Perspective | Finding | Severity | Classification | How it was verified | Disposition |
| --- | --- | --- | --- | --- | --- | --- |
| AR-01 | security | No user-controlled text reaches the new message; only integers derived from `HH:MM` parsing are interpolated | low | confirmed | Payload `09:30'; DROP TABLE bookings--` typed into the real start field: `screenshots/probe_X2.json` shows `payload_echoed_in_dom: false`, `executable_nodes_injected: 0`, `xss_flag: false`, and the verdict is `E_BAD_FORMAT` | no action |
| AR-02 | security | `@supabase/supabase-js` is declared in `package.json` line 20 and imported nowhere, so the dependency surface is larger than the app | medium | confirmed | `grep -rn supabase src` returns nothing; `npm ls @supabase/supabase-js` resolves it from the lockfile | filed as Issue #5, needs owner approval because `AGENTS.md` forbids unreviewed dependency changes |
| AR-03 | security | The template literal in `durationTooLongMessage` is an injection sink | high | unsupported | Read `src/lib/reason_codes.ts` lines 15-25 and `src/lib/validation.ts` lines 30-35: both arguments are `number`, produced by `parseTimeToMinutes`, which returns `null` for anything that is not `HH:MM`. AR-01's probe is the runtime half | rejected, no change |
| AR-04 | security | No secret, token or env file is tracked | info | confirmed | `git ls-files` scanned for `ghp_`, `gho_`, `AKIA`, `-----BEGIN`, `password=`, `secret=`, `.env`: no matches; `.gitignore` covers `node_modules`, `dist`, `.env*`, `*.local` | no action |
| AR-05 | tests | Before this branch nothing asserted `classify().message` for the over-cap case, so the sentence the student reads was untested and could be changed silently | medium | confirmed | Baseline: `src/lib/regression.test.ts` R3 asserts the `checkAvailability` reason list only, and `practice12_matrix.test.ts` T5 asserts the code, never the text | fixed in the branch by `src/lib/duration_feedback.test.ts` |
| AR-06 | tests | The new tests assert substrings of a UI sentence, so any deliberate rewording breaks them | low | confirmed | Read the assertions in `duration_feedback.test.ts`; the coupling is intended for a contract sentence, and the parity test pins the two paths against each other | accepted, documented |
| AR-07 | maintainability | The result panel prints the refusal twice, once from `decision.message` at `src/App.tsx` line 243 and once from `result.reasons` at lines 245-251 | medium | confirmed | Visible in `screenshots/after_T5_1440.png`; the sentence appears as a paragraph and again as a bullet | filed as Issue #4, deliberately not fixed inside PR #3 |
| AR-08 | maintainability | The change diverges from the message text frozen in the Practice #12 contract | medium | confirmed | `docs/01_contract.md` line 52 in the Practice #12 pack pins `Booking cannot be longer than 120 minutes.` for this code; row T5 of the low-code track printed that sentence | decided in `docs/05_contract_amendment.md`, amendment rather than revert |
| AR-09 | performance | The bundle grows by 0.15 kB | negligible | confirmed | `evidence/09_before_build.txt` 158.95 kB, `evidence/08_after_build.txt` 159.10 kB, gzip 50.64 kB to 50.72 kB | accepted, no action |
| AR-10 | performance | Building the string on every refusal is a hot path and should be memoised | medium | unsupported | `classify()` runs on a button press, not on render; the whole suite of 52 cases executes in 21 ms (`evidence/05_branch_npm_test.txt`), and the DOM captures show no measurable delay | rejected, memoising it would add state for nothing |
| AR-11 | performance | The in-page driver scans the DOM with `querySelectorAll` on every step | info | unverified | Not verified. The driver is coursework tooling under `tools/`, it is not imported by `src/` and does not ship in `dist`, so the claim has no bearing on the product | left open on purpose, out of scope |

## What verification overturned

Two reviewer claims died on evidence rather than on preference. AR-03 was raised as a high-severity injection
sink and is not one, because the interpolated values are integers behind a `HH:MM` parser, which the runtime
probe confirms. AR-10 asked for memoisation of a function that runs once per click. A third claim, that the
change moved the precedence order so a blocked room would now report the cap differently, was checked against
`validation.ts` lines 30-35 and against row D4 and the precedence case in the new test file: the order is
byte-identical, only the text after the code changed.

## What the reviewer could not do

It could not approve its own review, which is the point of the gate. Task #06 of the brief, a human reviewer
reading the diff and leaving substantive comments, is still open and is recorded as open in
`docs/04_evidence_matrix.md`. It also could not see the deployed page, because nothing is deployed: the app
runs from a local bundle served on 127.0.0.1 for the captures.

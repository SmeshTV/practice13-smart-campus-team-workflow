# Test table, expected against observed

Every observed cell below was read out of the running page. The runner is `tools/p13_shot.cjs`, which drives
Chrome over the DevTools Protocol: it selects the room card, types into the real time inputs, presses the real
Check button and reads the verdict, the reason code, the message and the booking titles back from the DOM. The
raw captures are `evidence/dom_before/*.json` and `evidence/dom_after/*.json`, one file per row.

Baseline is `main` at `3d52f9e`, served from the bundle built at 14:39. The change is `fix/duration-feedback`
at `41c622e`, served from the bundle built at 14:38. Same browser, Chromium 158, same 1440x900 viewport, clock
overridden to 09:00 in every row so the daytime sample data stays reachable.

## Duration boundary, the part Issue #1 touches

| Row | Input | Expected | Observed on baseline | Observed on the branch | Result |
| --- | --- | --- | --- | --- | --- |
| D1 | r1, 14:00 to 16:00, 120 min | Available, `OK` | Available, `OK`, no message line | Available, `OK`, no message line | Pass both, cap still inclusive |
| D2 | r1, 14:00 to 16:01, 121 min | Unavailable, `E_DURATION_TOO_LONG`, text names cap, request and amount to remove | Unavailable, `E_DURATION_TOO_LONG`, `Booking cannot be longer than 120 minutes.` | Unavailable, `E_DURATION_TOO_LONG`, `Booking cannot be longer than 120 minutes. You asked for 121 minutes, so shorten it by at least 1 minute.` | Baseline fails AC4, branch passes |
| D3 | r1, 10:00 to 14:00, 240 min | Unavailable, `E_DURATION_TOO_LONG`, plural wording | Unavailable, `E_DURATION_TOO_LONG`, `Booking cannot be longer than 120 minutes.` | Unavailable, `E_DURATION_TOO_LONG`, `... You asked for 240 minutes, so shorten it by at least 120 minutes.` | Baseline fails AC4, branch passes |
| D4 | r1, 14:00 to 14:00, 0 min | Unavailable, `E_DURATION_ZERO_OR_NEGATIVE` | Unavailable, `E_DURATION_ZERO_OR_NEGATIVE`, `Duration must be greater than 0 minutes.` | Unavailable, `E_DURATION_ZERO_OR_NEGATIVE`, same text | Pass both, precedence did not move |

## Repeated operation, invalid input and the rules that must not move

| Row | Input | Expected | Observed on the branch | Result |
| --- | --- | --- | --- | --- |
| R1 | D2 pressed three times in a row | Same answer every time, no state creep | Press 1, 2 and 3 all return Unavailable, `E_DURATION_TOO_LONG`, byte-identical message; baseline behaves the same way with its own text | Pass |
| R2 | r1, 14:00 to 15:00 after D2 | Available, `OK` | Available, `OK` | Pass |
| R3 | Start field set to `09:30'; DROP TABLE bookings--` | Refused as bad format, payload not echoed into the page | Unavailable, `E_BAD_FORMAT`, `Please enter valid times in HH:MM format.`; probe flags in `screenshots/probe_X2.json` | Pass |
| R4 | r1, 09:30 to 10:30 | Unavailable, `E_OVERLAP`, names the booking and its span | Unavailable, `E_OVERLAP`, `Overlaps existing booking "Calculus Lecture" (09:00-10:00).` on both builds | Pass, text untouched by this branch |
| R5 | r2, 10:00 to 11:00 | Unavailable, `E_BLOCKED` | Unavailable, `E_BLOCKED`, `This room is currently blocked and cannot be booked.` on both builds | Pass |
| R6 | r1, 13:00 to 14:00, touching the 12:00-13:00 booking | Available, touching endpoints allowed | Available, `OK` on both builds | Pass |

## Invariants

| Check | How it was observed | Result |
| --- | --- | --- |
| Existing bookings unchanged | `bookings_before` equals `bookings_after` in all sixteen JSON captures, and `src/lib/data.ts` is not in the diff | Pass |
| Reason code set unchanged | `src/lib/reason_codes.ts` union untouched, one exported function added next to it | Pass |
| Precedence unchanged | D4 fires the zero-length code, D2 fires the cap while r2 is blocked and r3 is booked in the same window; asserted in `duration_feedback.test.ts` | Pass |
| Full suite | `npm test`: 44 passed on baseline, 52 passed in 4 files on the branch | Pass |
| Shared matrix | `npm run test:matrix`: 10 passed on both | Pass |
| Static checks | `npm run typecheck` and `npm run lint` clean on both | Pass |
| Narrow screen | 390x844 with a Pixel 7 user agent, `horizontalOverflow: false` before and after, frames `screenshots/before_T5_390.png` and `after_T5_390.png` | Pass |
| Bundle size | 158.95 kB to 159.10 kB, gzip 50.64 kB to 50.72 kB, from `evidence/09_before_build.txt` and `evidence/08_after_build.txt` | Pass, plus 0.15 kB |

## What was not executed

No browser-compatibility matrix beyond the single Chromium 158 the driver controls. No automated
accessibility audit and no screen-reader pass, so the narrow-screen row is a layout measurement only. No load
test, and none is meaningful for a page with five cards and no backend. R3 was run against the branch build,
not against baseline. The manual user test with a second person required by the practice brief has not
happened yet, see `docs/04_evidence_matrix.md`.

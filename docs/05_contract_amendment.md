# Contract amendment: the message text for `E_DURATION_TOO_LONG`

Practice #12 froze one sheet of requirements for two implementations. `docs/01_contract.md` in that pack states
the rule at line 17, the answer table at line 52 and row T5 at line 71. Line 52 reads:

    | `E_DURATION_TOO_LONG` | false | Booking cannot be longer than 120 minutes. |

Practice #13, through Issue #1, changed exactly that sentence in the code-based track. The low-code track from
Practice #12 still answers with the old wording, and it cannot be re-compared today: the deployment answers
`401 Unauthorized` behind the platform's site-password wall, checked 2 December 2026 at 14:48 +0500, and the
trial it runs on lapses today, after which the platform removes deployments and archives the project.

## The decision

Amend the contract, do not revert the change. Two reasons.

The normative columns are the verdict and the code. The whole point of freezing the sheet before implementing
was that both tracks had to agree on `available` and on which code fires, in a fixed precedence order. The text
column was written so a reader could recognise the answer, not so a string could be diffed. Practice #12 already
treated it that way: row T5 was scored on verdict and code, and the low-code app's refusal text was never
byte-compared with the code track's.

The brief for Practice #13 asks for the change. Task #03 says to change the validation message for a 121-minute
request. A contract that forbids the change its own next practice requires was never the point of freezing it.

## What is therefore true now

| Item | Practice #12 state | Practice #13 state |
| --- | --- | --- |
| AC2 rule, duration greater than 0 and at most 120 | unchanged | unchanged |
| Verdict and code for 121 minutes | `false`, `E_DURATION_TOO_LONG` | `false`, `E_DURATION_TOO_LONG` |
| Precedence position of the code | sixth of eight | sixth of eight |
| Sentence shown to the student | `Booking cannot be longer than 120 minutes.` | `Booking cannot be longer than 120 minutes. You asked for 121 minutes, so shorten it by at least 1 minute.` |
| Low-code track answer for the same row | as above | not comparable today, the app sits behind a `401` password wall and the trial ends 2 December 2026 |

The amended line for the contract sheet, if it were rewritten rather than annotated:

    | `E_DURATION_TOO_LONG` | false | Booking cannot be longer than 120 minutes. You asked for N minutes, so shorten it by at least N-120 minutes. |

## What this costs, stated as a cost

Cross-implementation text comparison for this one row is no longer possible. Anyone who wants to re-run the
Practice #12 comparison after this change has to compare verdict and code, which is what the sheet was for, and
treat the wording as a display concern. The Practice #12 pack is left exactly as it was submitted; the
amendment lives here, next to the change that caused it, rather than retro-editing a finished submission.

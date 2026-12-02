# Smart Campus Room Availability Checker

Practice work #13, Software Engineering, KBTU. Nurmakhanbetov Arman, 24B031935.

This repository carries the code-based Smart Campus Room Availability Checker forward into a full team
workflow: issues, a feature branch, a pull request, a human review, an AI review log and a merge gate. The
application itself is the frozen final version from Practice work #12, and the booking rules are not touched
here.

## What the app does

A student picks a room, a start time and an end time, and the checker answers Available or Unavailable with a
reason. One fictional campus, five rooms, a fixed set of fictional bookings. No login, no personal data, no
database, and nothing is ever booked.

Rules, in the precedence order the contract fixes:

| Code | Meaning |
| --- | --- |
| `OK` | Available. |
| `E_BAD_FORMAT` | Time is not `HH:MM`. |
| `E_ROOM_NOT_FOUND` | No such room. |
| `E_OUT_OF_RANGE` | Outside 00:00 to 24:00. |
| `E_START_NOT_FUTURE` | Start is not after the current time. |
| `E_DURATION_ZERO_OR_NEGATIVE` | Duration is 0 or negative. |
| `E_DURATION_TOO_LONG` | Duration is above the 120 minute cap. |
| `E_BLOCKED` | Room is blocked. |
| `E_OVERLAP` | Overlaps a booking in that room. |

## Setup

Node 24 and npm. Nothing else, no accounts, no keys.

    npm ci

## Commands

    npm run dev        # local dev server
    npm test           # vitest, all suites
    npm run test:booking   # booking rules only
    npm run test:matrix    # the eight Practice #12 rows as assertions
    npm run typecheck
    npm run lint
    npm run build

There are no environment variables and no secrets in this project. `.gitignore` keeps `node_modules`, build
output, logs and local env files out of the repository.

## Layout

    src/lib/types.ts          shared types and the two numeric constants
    src/lib/data.ts           fictional rooms and bookings
    src/lib/availability.ts   overlap maths and the legacy reason-list checker the UI also renders
    src/lib/validation.ts     classify(): raw interval in, one Decision out
    src/lib/reason_codes.ts   the reason codes and their default texts
    src/App.tsx               form, result panel, timeline
    src/components/           RoomCard, Timeline

## Working on this repository

Read `AGENTS.md` first. It states the safe commands, the forbidden actions and the acceptance criteria that
must stay true. Open an issue before changing code, work on a branch named after the issue, never push to
`main`, and do not merge without a human approval.

## Practice work #13 artefacts

| Document | What it holds |
| --- | --- |
| `docs/01_test_table.md` | Expected against observed, every row read out of the running page |
| `docs/02_ai_review_log.md` | Read-only agentic review, 11 findings, three perspectives, each classified and verified |
| `docs/03_background_agent_plan.md` | The bounded background-agent task for Issue #2, designed only, never executed |
| `docs/04_evidence_matrix.md` | Issue to branch to commit to pull request to reviewer to test result, plus what is still open |
| `docs/05_contract_amendment.md` | The frozen Practice #12 sentence this change contradicts, and the decision about it |
| `docs/06_reflection.md` | What the workflow caught that an edit would not have |
| `evidence/` | Run logs and the raw DOM captures behind every observed cell |
| `tools/` | The DevTools Protocol driver that produced them |

Chain: baseline `3d52f9e` on `main`, Issues #1 and #2, branch `fix/duration-feedback`, commits `41c622e` and
`edea9eb`, Pull request #3, open and awaiting a human review.

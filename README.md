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

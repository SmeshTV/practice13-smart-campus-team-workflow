# Background-agent task design for Issue #2

Hypothetical, and labelled as such: no paid background-agent product was used and nothing here ran
autonomously. The task is written the way it would be handed to an asynchronous agent, with the boundaries the
brief asks for.

## The task as it would be sent

> Repository `SmeshTV/practice13-smart-campus-team-workflow`, issue #2. Add a regression test that pins the
> 121-minute refusal on the `classify()` path in `src/lib/validation.ts`, including the inclusive 120-minute
> boundary and the zero-length case, so a change to the sentence cannot pass unnoticed. Do not change any file
> under `src/lib/` other than adding a new test file. Return a branch, a diff, the test output and a draft pull
> request description. Stop and report instead of proceeding if any acceptance criterion in issue #1 or #2
> would have to be weakened to make the tests pass.

## Isolation

A dedicated git worktree off `main`, `git worktree add ../agent-issue-2 -b agent/issue-2-regression-test main`,
so the agent never touches the working copy a human is editing. Nothing merges into `main` from that directory
by construction; the only exit is a pushed branch and a pull request.

## Allowed files

- `src/lib/duration_feedback.test.ts`, create or edit.
- Nothing else. `src/lib/availability.ts`, `src/lib/validation.ts`, `src/lib/reason_codes.ts`, `src/lib/data.ts`,
  `src/App.tsx`, `package.json`, `package-lock.json`, `AGENTS.md`, `.gitignore` and every config file are
  read-only for the agent.

## Allowed commands

    npm ci
    npm test
    npm run test:booking
    npm run test:matrix
    npm run typecheck
    npm run lint
    git diff --stat
    git log --oneline main..HEAD

Anything else is out of bounds, including `npm install <pkg>`, `npm audit fix`, `npm uninstall`, `rm`,
`git push --force`, `git rebase`, `git checkout main` and any command that reaches the network beyond the
package registry already pinned in the lockfile.

## Runtime and sandbox

No network except the npm registry, and only through the committed lockfile. No browser, because the task is a
unit test; the DOM-level checks stay with the human, who owns `tools/p13_shot.cjs`. Fifteen minutes of wall
clock and one retry after a failure, then stop and report. No background loop and no scheduled rerun.

## Prohibited

Secrets in any form: no reading or printing `.env`, no credentials, no tokens in the diff or in the report.
No production access of any kind, this repository has none. No deployment. No merge to `main`, no direct push
to `main`, no approval of its own pull request. No dependency added, removed or bumped. No editing of an
existing assertion, which is the specific way an agent could make a red suite look green.

## Artifacts it must return

1. Change summary: what was added, in under ten lines, naming every file touched.
2. The diff itself, `git diff main...HEAD`, as text.
3. Test logs: full `npm test` output with the pass and fail totals, plus `npm run typecheck` and `npm run lint`
   exit status.
4. Build result: `npm run build` exit status and the emitted bundle size.
5. Risk notes: anything the agent noticed but did not change, each with file and line, and an explicit statement
   of which acceptance criteria it checked and how.
6. A draft pull request description that links Issue #2 and states what the reviewer should try to break.

## Human gate before merge

A named human opens the diff and reads it against the acceptance criteria in Issues #1 and #2, runs
`npm ci && npm test` locally rather than trusting the returned log, and confirms three things: no existing
assertion was edited, no dependency changed, and the new test would actually fail if the message were reverted.
Only then does the pull request get approved and merged, and the worktree is removed. If the agent returns no
artifacts, times out, or touches a file outside the allowed list, its branch is deleted unmerged and the task
goes back to the human with a note about which boundary was crossed.

## Rollback

Because nothing merges without approval, rollback for a bad change that did get through is
`git revert -m 1 <merge-commit>` on `main`, which keeps history and reopens the issue. The fictional booking
data and the reason codes are never mutated by this class of task, so no data restoration step exists; if a task
were ever allowed to touch `src/lib/data.ts`, the plan would additionally require a baseline commit recorded
beforehand and a fixture snapshot to diff against.

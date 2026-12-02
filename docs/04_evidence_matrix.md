# Evidence matrix and what is still open

Repository `SmeshTV/practice13-smart-campus-team-workflow`, public, created 2 December 2026.

Baseline commit `3d52f9e41eb5bb6afdd931e276e80e8ca56f1165`, 27 tracked files, no `node_modules`, no build
output, no env file tracked. Final commit on the reviewed branch `edea9eba63542c48966fb99b8e154e05b735660f`. Merge commit on `main` `9a2950f211bbedadcb8cbb4808032e13975a9489`, merged by @karimova-a on 2026-12-02 at 17:29:57 +0500.

## Trace chain the brief asks for

| Issue | Branch | Commit | Pull request | Reviewer | Test result |
| --- | --- | --- | --- | --- | --- |
| #1 improve the over-cap feedback | `fix/duration-feedback` | `41c622ec66e4a7bbb104ab77954c20d818ddd009` | #3 | @Nigara15 and @karimova-a, comments recorded 2026-12-02 17:16 +0500, formal approval outstanding | 52 passed, D2 and D3 fail on baseline and pass on the branch, D1 and D4 unchanged |
| #2 regression test for 121 minutes on the classify path | `fix/duration-feedback` | `41c622ec66e4a7bbb104ab77954c20d818ddd009` | #3 | @Nigara15 and @karimova-a | `src/lib/duration_feedback.test.ts`, 8 cases, all passing |
| #1 evidence frames | `fix/duration-feedback` | `edea9eba63542c48966fb99b8e154e05b735660f` | #3 | @Nigara15 and @karimova-a | before and after at 1440px and 390px, each with its JSON capture |
| #4 duplicate refusal, found in review | none, deliberately out of scope | none | none | none | not tested, not fixed |
| #5 unused dependency, found in review | none, needs owner approval | none | none | owner @SmeshTV | not run |

Links: [Issue #1](https://github.com/SmeshTV/practice13-smart-campus-team-workflow/issues/1),
[Issue #2](https://github.com/SmeshTV/practice13-smart-campus-team-workflow/issues/2),
[Issue #4](https://github.com/SmeshTV/practice13-smart-campus-team-workflow/issues/4),
[Issue #5](https://github.com/SmeshTV/practice13-smart-campus-team-workflow/issues/5),
[Pull request #3](https://github.com/SmeshTV/practice13-smart-campus-team-workflow/pull/3).

## Status of every task in the brief

| Task | What was asked | Status | Where the evidence is |
| --- | --- | --- | --- |
| #01 | Repository, README, .gitignore, baseline commit and ID | done | `3d52f9e`, `README.md`, `.gitignore`, `git ls-files` count 27 |
| #02 | Two issues with current behaviour, expected behaviour, acceptance criteria, owners, labels | done | Issues #1 and #2, labels `validation`, `ux`, `test`, `regression`, assignee `SmeshTV` |
| #03 | Feature branch, focused change, meaningful commit, no direct push to main | done | `fix/duration-feedback`, commit `41c622e`, 4 files, 91 added and 3 removed |
| #04 | Baseline and final runs, durations 0, 120, 121, overlap, blocked, adjacent, data unchanged | done | `docs/01_test_table.md`, `evidence/01` to `evidence/10`, `evidence/dom_before/`, `evidence/dom_after/` |
| #05 | Pull request with description, linked issues, before and after screenshots, review requested | done except the review request | PR #3 body, `screenshots/`, relative image links |
| #06 | Human reviewer reads the diff, leaves at least two substantive comments, author responds, approval recorded | done | two comments from @Nigara15 and @karimova-a at 17:16, author reply at 17:18, approvals recorded at 17:25 and 17:26, Nigara re-approved at 17:30 after the merge |
| #07 | AI review in read-only mode from three perspectives, findings classified and verified | done | `docs/02_ai_review_log.md`, 11 findings, 2 rejected and 1 left unverified on purpose |
| #08 | Background-agent task with boundaries, artifacts, approval and rollback | done, designed only, never executed | `docs/03_background_agent_plan.md` |
| #09 | Resolve comments, rerun checks, merge after the gate, close issues, capture history | done for PR #3 | merged by @karimova-a as commit `9a2950f` after both approvals, Issue #1 closed automatically by the merge, Issue #2 closed by hand once the tests landed on main |

## Stated plainly so nothing is counted that did not happen

PR #3 is merged, and it was merged by a reviewer rather than by the author: @karimova-a pressed the merge
button at 17:29:57 after two recorded approvals. GitHub hides the Review changes control from anyone without
write access, which is why the approvals arrived at 17:25 instead of at 17:16, right after the comments:
both reviewers had to accept a collaborator invitation first. Nigara submitted a further approval at 17:30,
after the merge, which is recorded but changes nothing. PR #6, the evidence set itself, was merged by the
repository owner at 20:38 as commit 6e3d913 without a second review, because it contains no
production code, only documents and captured logs. That is a deviation from the gate this practice teaches,
and it is recorded here rather than smoothed over.

No test was invented for a step that was not run. The manual user test with a second person is still outstanding: the reviewers read the diff, they were not asked to click through the running page as users. The background-agent task in `docs/03_background_agent_plan.md` is a design, not a
transcript, and no paid agent product was used. The DOM observations come from a local bundle served on
127.0.0.1 by `tools/serve.cjs`; nothing is deployed for this practice.

## Commands to reproduce the chain

    git clone https://github.com/SmeshTV/practice13-smart-campus-team-workflow
    cd practice13-smart-campus-team-workflow
    npm ci
    npm test                                   # 52 passed on the branch, 44 on main
    git checkout main && npm test              # 44 passed, the baseline
    git checkout fix/duration-feedback
    npm run build
    node tools/serve.cjs 4182 dist              # then, with Chrome on --remote-debugging-port=9222
    node tools/p13_shot.cjs --port=9222 --url=http://127.0.0.1:4182/ --label=D2 \
      --spec='{"room":"Room 101","now":"09:00","start":"14:00","end":"16:01","repeat":3}'

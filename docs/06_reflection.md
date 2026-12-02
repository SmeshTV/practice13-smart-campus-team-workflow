# Reflection: what the collaboration changed about this specific diff

Written by the author. The AI half of the collaboration is quoted with its tool and model in
`docs/02_ai_review_log.md`; the human half has not happened yet and is recorded as missing in
`docs/04_evidence_matrix.md`.

Four things came out of running this as a workflow instead of as an edit.

The first is that the sentence I was changing had no test on it. I opened Issue #1 believing the over-cap case
was covered, because `regression.test.ts` R3 is literally named "a 121 minute duration is rejected but exactly
120 is accepted". It is, through `checkAvailability`. The line the student actually reads comes from
`classify()`, and nothing asserted its text, so I could have shipped a wording change that no test would ever
notice. Writing Issue #2 honestly meant writing "the test you asked for partly exists, here is the half that
does not".

The second is a break I would not have looked for. Changing one string turned out to contradict a frozen
artefact from the previous practice, the contract sheet that both implementations were scored against. The
review found it by following the string back to `docs/01_contract.md` line 52. Deciding it, rather than
discovering it after submission, is the whole value of a review gate, and the decision is written down in
`docs/05_contract_amendment.md` with the cost stated as a cost.

The third is a thing that did not get fixed. The panel prints the refusal twice, which the longer sentence makes
obvious. It is a two-line change and it was tempting to slip it into the same branch. It went to Issue #4
instead, because a diff that changes one thing can be reviewed by reading it once.

The fourth is the least comfortable and the most important. The pull request is still open. The brief forbids
approving your own change, and there is no merge commit to show, so the last task in the practice is genuinely
unfinished rather than papered over. Collaboration improved the artefacts I could produce alone and prevented
me from claiming the one I could not.

What I would change next time: the reviewer would be named before the branch is written, not after, because two
of the four findings above are questions about intent that only a second reader can answer.

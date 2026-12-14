# Roadmap / 开发路线

See [Project status](PROJECT_STATE.md) and [User guide](USER_GUIDE.md).

## Product rule

Care Notes should solve a difficult caregiving problem with the least required setup possible:

> **one Android phone + one caregiver must be enough for the core workflow.**

Wearables, Health Connect, smart-home events, cameras and other integrations are optional later evidence sources. They are not the product and must not become prerequisites.

## 2.0 · Family handoff cards

- [x] Request and return a reply without sharing an entire workspace or requiring an account.
- [x] Reject a stale or previously accepted reply and keep attribution through backup and restore.
- [x] Provide a fictional walkthrough and automated tests.
- [ ] Run the two-phone guide on independent Android devices and browsers. Measure where first-time users stop.
- [ ] Review messaging compatibility and the four languages currently using English fallback.

## 1.3.1 shipped web/Android workflow

- [x] Version-linked questions, attributed replies, explicit review and correction-triggered recheck.
- [x] Full-history backup/restore and question-inclusive handoffs.
- [x] Publish the original-key signed Android 1.3.1 APK, preserving upgrade compatibility.
- [ ] Independent caregiver feedback and physical Android walkthrough.

Historical planning below is retained for context; current status is in PROJECT_STATE.md.

## Working prototype on `main`

- [x] Local recording, paragraph capture, original evidence, corrections and backups.
- [x] Chinese / English / Spanish interface and localized fictional examples.
- [x] Episode workspace: explicit selection, manually linked accounts, missing-information prompts, incomplete-group warnings and handoff export.
- [x] Optional AI classification adapter with mocked contract tests; not required by the episode workflow.
- [x] Public MIT source and GitHub Actions checks.

## Current phone-first reconstruction branch

- [x] Fixed fictional multi-day case using only caregiver/self phone records; no extra hardware.
- [x] Conservative review candidates for unlinked records with the same category and close known time.
- [x] Candidate output keeps evidence IDs and never automatically merges records.
- [x] Explicit accept and reject controls in the phone-friendly episode workspace.
- [x] Rejected candidates remain a local review preference and stay out of the normal handoff.
- [x] Accepted candidates keep both original source records separately reviewable.
- [x] Tests for expected candidates and expected non-candidates, missing dates, uncertainty and no silent association.
- [x] Simplified Chinese, English, Spanish, French, Japanese and Korean interface/help/episode/candidate/demo coverage.
- [x] Offline shell includes all shipped language modules.

## Before this branch can merge

- [ ] Latest CI must be green after all documentation/UI changes.
- [ ] Real Android phone walkthrough: capture → reconstruct → accept/reject candidate → clarify → export → backup/restore.
- [ ] Switch through all six languages and check that personal records remain unchanged.
- [ ] Check narrow-screen layout, enlarged text and browser behavior, especially longer French labels and Japanese/Korean wrapping.
- [ ] Confirm user-facing wording never makes a candidate sound like a fact.
- [ ] Do not claim independent native-language or clinical translation validation until it actually happens.
- [x] Clean replacement PR #3 targets `main`; the older diverged v0.3 PR was closed unmerged as superseded.

## Next meaningful capability after the merge

The next work should make the reconstruction feel more useful, not merely more complex:

- [ ] Improve clarification questions so the app asks fewer, more consequential questions.
- [ ] Add richer fictional cases with sparse days, conflicting accounts and later corrections; measure omissions, unsupported associations and review effort.
- [ ] Explore evidence-bound semantic suggestions only if every proposal remains rejectable and traceable to source IDs.
- [ ] Design the Android native shell around the same episode workflow, quick capture, local storage and export.
- [ ] Add a personal-baseline/change view only when it provides actionable context beyond ordinary charts.
- [ ] Later, optionally integrate Health Connect or other consented sources without weakening the one-phone/no-extra-hardware path.

## Not product goals

- generic mood tracking or statistics as the main experience;
- requiring smart-home or camera infrastructure;
- automatic diagnosis;
- medication adjustment advice;
- automatic hospital-admission decisions;
- invented certainty when evidence is missing;
- silently resolving conflicting accounts;
- “AI understood it” claims without evidence-bound evaluation.

The OpenAI open-source support application is a project goal, but development and release claims must remain based on real code, real maintenance and real external feedback. Do not manufacture stars, users, issues or adoption.

# Phase 4. Build

Goal: ship plan items in rounds the owner can review quickly, with nothing reaching production that the owner did not pick.

## The lazy ladder

Stop at the first rung that holds:

1. Does it need to exist? If the need is speculative, skip it and say so in one line.
2. Is it already in the codebase? Reuse it.
3. Does the platform do it? CSS over script, an HTML element over a component, a database constraint over app code.
4. Does an installed dependency do it?
5. Can it be one line?
6. Only then: the least code that works.

The ladder runs after you understand the problem, never instead of it. For a bug, find every caller of the function you are about to change: one fix in the shared function beats a guard in each caller.

## The technique ladder for motion

CSS transitions and keyframes, then the Web Animations API, then one small library, then the GPU. Most sites never need a library: view transitions handle page changes and Web Animations handle the rest. Check a library's license before any code depends on it.

## Platform choice

Test the hardest idea on the candidate platform before committing (the feasibility track in phase 2). A site builder that limits code to a canvas or a component box can block the one interaction the design rests on. If the test fails, move platforms now, before real work is lost.

## Rounds

One round is one set of plan items, built, checked and reported together.

Build every state the synthesis named, not only the happy path: empty, loading (a skeleton shaped like the content, so nothing shifts), error (in place, keeping what the reader typed), success, and the longest real content. Interactions get the feel details by name: **pointer cancellation** (act on release), **touch tolerance**, **press feedback**, **interruptible** motion, **scroll restoration** on Back. [vocabulary.md](vocabulary.md) has each one in a line.

1. Each item on its own branch off the round's integration branch, in its own worktree when several agents build at once; never two writers on the same files. Shared parts (tokens, nav, footer) are built first, by one lane.
2. Each lane runs the fast checks on its own pages in chromium. After the merge, run every gate in `scripts/` on the merged build in chromium, webkit and firefox ([engineering.md](engineering.md) §9).
3. A/B options branch off the merged result (`review-a-home`, `review-b-home`), so each preview shows the whole site. Push branches only, never the production branch, so the host builds a preview URL per branch.
4. Record what the owner needs to see: a short film of each moment, stills at desktop and phone width, the preview links.
5. Send one report (`templates/round-report.md`): what landed, the links, the check output in the same words the checks print, and every open question with its choices. No progress pings in between.
6. On the owner's pick: merge, build, run the gates on the merged result, deploy, then check the live site (phase 6, live parity).
7. Write one progress entry (`templates/progress-entry.md`) and update the handoff page.

## Briefing a builder

The first message to a builder matters most. Put in it:

- the exact values: token names with their numbers, type sizes, spacing steps, the grid. A design system that exists in the project is not one the builder has read;
- the sections in order, with their real copy and every state;
- what to avoid, in the owner's words;
- the check that will prove it.

After that, ask for one change at a time: the element, what it is now, what it should be. To rethink a layout, start again from the brief on a new branch. Do not tell a working session to "step back and reconsider": it tends to throw away what was right.

Source: Contra Labs compared five designers in Claude Design on one brief. The one opening that named visual values gave the only result its designer called production-ready. In the longest session, quality hit its lowest point right after a "step back and reconsider" prompt. Five people, one brief, results they rated themselves: a hint, not proof.

## Device frames and screenshots

Readers notice fake frames. Drawn device frames look fake; use manufacturer bezels (Apple publishes them for its devices, with a license to accept) and browser screenshots composited into a real laptop bezel. Show a phone beside a laptop at true relative scale. Take screenshots with a real viewport (the bundled Playwright MCP server or `scripts/reader.mjs shot`), not a headless window size flag: one tool laid phone pages out about 500 px wide and cropped them, so every phone still it made was wrong.

## Share cards

Make one share image per important page (1200 by 630), set `og:image` with width and height, and check what each network actually fetched (phase 6). An animated share loop (`og:video`) is supported unevenly; treat it as a bonus, never as the card.

## Commits and deploys

Follow [engineering.md](engineering.md): one branch per item, checkpoint commits after each passing step, lanes merged into the round's integration branch, one draft PR from there to the production branch with the check output and a link to the round report, the owner merges. Two traps from real runs:

- If a push hook does extra work (for example publishing a public copy), check that it ran. A hook can fail while the push itself succeeds.
- Large pushes over HTTPS can time out (HTTP 408). Retry once with a bigger buffer (`git -c http.postBuffer=524288000 push`) before anything else.

## Done when

- The owner picked every open A/B.
- The merged build passed every gate in three engines.
- The live site matches the build (phase 6).

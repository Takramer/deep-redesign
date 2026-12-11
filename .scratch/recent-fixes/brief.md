# Recent fixes: brief

Goal: fold what Oct to Dec 2026 work showed into the deep-redesign skill. Branch `claude/recent-fixes`, no push.

Done when: `node scripts/check.mjs` passes, every change below maps to a line here, the report says what was left out.

## Evidence

- Installed copy `~/.claude/skills/deep-redesign/` holds two fixes never committed back: the `data-optical` skip in align.mjs (with rubric O1 and a line in 05-testing.md), and video blocking in lib.mjs (Grace One, Nov 2026: our own headless runs were 82% of its Framer traffic). The repo is ahead on one line (SKILL.md "ten scripts").
- The installed `scripts/` folder also holds 64 throwaway probes (`_r10_*.mjs`, `_ulqa_*.mjs`, `_village-*.mjs`) and six `pal-*.png` stills, about 1 MB, written by sessions on takd and underline. Nothing in SKILL.md says where probes go.
- `_line.mjs` probed the footer junction for doubled rules by hand; `_menu.mjs`, `_phone.mjs`, `_tap.mjs` probed phone menus by hand.
- takd commits since Nov: "case device pairs share a baseline" (11-14), "Contents cut inside words" (11-19), "centre Work nav button" (11-16), "Hang headings on the text edge" (11-21), "Pause on the name's baseline" (12-06).
- Memory `mobile-x-only-scrollers` (11-21): `overflow-x: auto` turns `overflow-y` to `auto`, so a few px poking out gives a sideways row vertical drag.
- CLAUDE.md §10 standing rules, each from a hand correction.

## Bugs

| ID | Where | Fault | Fix |
|---|---|---|---|
| B1 | lib.mjs | Video loads in every headless run | Port `noVideo` from the installed copy; `QA_MEDIA=1` lets it load |
| B2 | align.mjs | A deliberate optical nudge is flagged forever | Port the `data-optical` skip, rubric O1 and the 05-testing line |
| B3 | align.mjs | `vis()` counts a drawer parked off screen, so its controls fail `target` and `centre` | Same off-screen test taste.mjs already has |
| B4 | widths.mjs | `--hold` counts lines as height / line-height, padding and border included, so a padded one-line button reads as two lines | Measure the content box |
| B5 | lib.mjs | `fileFor` path guard is a bare prefix test: `/x/dist` also admits `/x/dist2/...` | Compare against `dir + path.sep` |
| B2b | agents/taste-reviewer.md | The installed agent has an O1 step (optics first, at 3x) never committed back | Port it |
| B6 | installed copy | 64 probes left in the skill folder | Not deleted by me; command for Thomas below. `.gitignore` gets `scripts/_*` so a copy-back never commits them |

Checked, no fault found: motion-trace.mjs (self-check passes, sampling window and units already right), taste.mjs (self-test passes; skimmed, not read line by line).

## §10 rules the scripts did not check

| ID | Rule | New align.mjs kind |
|---|---|---|
| R1 | Where two boxes meet they share one border | `double` already caught touching borders; now also two rules 1 to 3 px apart, which read as a double line at 400% |
| R2 | Icon + label centre as one group | Already measured as one group (the ink box is the union of text and child boxes); the fixture now proves it |
| R3 | Devices in one scene share a baseline; paired mockups centre on each other | `pair`: two images side by side that share neither top, centre nor bottom |
| R4 | Long menus on phones never wrap; cut the last item mid-word | `menu`: a nav row or tab list that wraps onto two lines on a phone, or a sideways scroller whose edge falls between items so nothing shows there is more |
| R5 | Sideways-only scrollers never drag up and down | `drag`: a sideways scroller with `overflow-y` not hidden and content taller than its box |
| R6 | Nothing butts against a border | `edge`: text within 2 px of a drawn border or fill edge of its box |

## Tests

- `scripts/fixtures/defects.html`: one fault per check, each on an element with an id.
- `scripts/fixtures/clean.html`: the same constructs done right. Must pass align at 390, 768, 1440 and widths at all 11.
- `scripts/check.mjs`: runs lib and motion-trace self-checks, taste self-test, align and widths on both fixtures; asserts every defect id is flagged and the clean page passes. `align.mjs --self-test` now runs on the same fixtures.

## SKILL.md gaps

- G1: says only lib and motion-trace carry self-checks; point to `node check.mjs`.
- G2: nothing on where probes go. Rule: write one-off probes to the project's `.scratch/` or `/tmp`, never into the skill folder.
- G3: the §10 rules that came from hand corrections are nowhere in the skill. Add them to the align row and 05-testing, with `data-optical`.
- G4: video blocking and `QA_MEDIA=1` undocumented.

## Left out

- A real touch gesture for R5 (CDP `Input.synthesizeScrollGesture`): Chromium only; the computed check covers the cause. Add if a scroller passes `drag` and still moves.
- Optical checks a script cannot make (triangles toward their point, round shapes overshooting, cap-height alignment, hanging side bearing). These stay with the eye at 3x and rubric O1.
- "Paired mockups centre on each other" when stacked, and "a set of covers shares one background treatment": need image content, not boxes.
- "Spacing for the same relation is the same everywhere": taste.mjs already inventories gaps and marks drift.

## Reinstall (for Thomas)

The repo is now the source of truth. After merge:

```
rsync -a --delete --exclude node_modules /Users/thomaskramer/Downloads/aiProjects/deep-redesign/skills/deep-redesign/ ~/.claude/skills/deep-redesign/
```

`--delete` removes the 64 probes and `pal-*.png`; copy any you want to keep first. Then the agent whose text changed:

```
cp /Users/thomaskramer/Downloads/aiProjects/deep-redesign/agents/taste-reviewer.md ~/.claude/agents/taste-reviewer.md
```

Playwright for the repo's own scripts folder, once (or run checks from the installed folder, which has it):

```
npm install --prefix /Users/thomaskramer/Downloads/aiProjects/deep-redesign/skills/deep-redesign/scripts
```

## Decision log

- Kept new checks inside align.mjs rather than a new script: same page walk, same `--shots` outlines, one command.
- R3 accepts top, centre or bottom: top-aligned card rows and centred device pairs are both intended on takd.
- `pair` floor: 40 px on the short side, 80 on the long. A phone mockup is narrow; the first floor (80 x 80) missed it.
- Tuned on takd's build (`takd/site/dist`, every sitemap page at 390, 768, 1440), read only:
  - `edge` flagged eight labels hanging off thin tick marks on About. Text outside its box is not butting it: skip when any side is more than 1 px outside.
  - `pair` flagged a case hero against a WebGL canvas drawing a button's glass. Canvas and art inside buttons are chrome: left out.
  - `menu` flagged four slide decks that snap one slide per swipe. The rule is for menus: rows holding pictures are left out. A gallery was added to the clean fixture to hold that.
  - After tuning, the new kinds report one finding on takd: `/style` at 768, two-digit numbers in the 24-column grid diagram fill their column edge to edge. A true fault, takd's to fix. Old kinds: the Good Word sphere's `target` findings, already known (axe flags them too).
- B4 proved: HEAD's widths.mjs reports the clean fixture's padded one-line button as wrapping at every width; the fixed one passes.
- Fresh-context code review (code-reviewer agent), fixed:
  - B7 lib.mjs `fileFor` found nothing for a relative folder (`live-parity.mjs dist ...` reported every page missing). This was broken before this branch too. It now resolves the folder first, and the self-check covers a relative path.
  - `edge` took an inline ancestor (an underlined link around `<strong>`, inline code with token spans) as the box. Inline boxes are skipped; the clean fixture holds both.
  - `drag` only flags 2 to 40 px of vertical overflow, and never on `pre` or `textarea`: two-way code and table scrollers overflow by far more.
  - `menu` leaves out footer navs, text slides (an item wider than 80% of the row) and code.
  - `scrollsX` runs before `vis()`, the costly test. A patching error in `noVideo` no longer shows as "Playwright not found".
  - Clean fixture buttons get a 4 px margin, so a wider default font cannot wrap them into a doubled border.
- Review points left: items past the right edge of a sideways menu are not target-checked at scrollLeft 0. They are usually the same size as the visible ones.

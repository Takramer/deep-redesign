# WCAG 3 draft, APCA and craft checks: research notes

## Progress

- Done: research (2026-12-17), sources below. Read the current QA loops in deep-redesign and studio.
- Decided: APCA leads design choices, WCAG 2.2 AA stays the legal floor. No apca-w3 package (its licence is not MIT, see Licence); a small script from the published formula and constants instead, constants unchanged.
- Done: both skills edited (2026-12-17). check.mjs passes all 13 checks. APCA values match apcacontrast.com on 7 of 7 pairs.
- Done: proven on a real portfolio site (read only) and on the sample page. Sample 9 fails, 0 after its fixes. Portfolio contrast 9 fails, 2 after token fixes in a copy under /tmp.
- Decided: large text is 36 px or 24 px bold, as the official calculator words it; Bronze names only text over 36 px.
- Decided: a fix offers the nearest token and, when smaller, a one step colour, since a token can flatten a hierarchy. Pairs on several elements are fixed at the shared token. `data-contrast-example` marks a bad example shown on purpose.
- Done: ported one fix found only in an installed copy (keyboard.mjs: buttons without ids are separate stops, not a trap), with a sample case.
- Decided: other installed-only differences in studio are personal setup (names, paths, accounts), not lost edits, so they stay out of this public repo.
- Next: owner reviews the draft pull requests. Merging and installing wait for the owner's OK.

## Status today (checked 2026-12-17)

- WCAG 3.0 is a W3C Working Draft, latest dated 10 September 2026; editor's draft dated 9 December 2026. Not a legal standard. W3C says it is "not expected to be a completed W3C standard for a few more years" and "will not supersede WCAG 2". Sources: https://www.w3.org/TR/wcag-3.0/ , https://w3c.github.io/wcag3/guidelines/ , https://www.w3.org/WAI/standards-guidelines/wcag/wcag3-intro/
- APCA is not named in either draft. The text contrast requirement reads "meets @@[contrast measure to be determined]" and is marked Developing. The glossary term "Contrast ratio test" is Exploratory, with the note "The contrast algorithm used in WCAG 3 is yet to be determined." So APCA is a candidate method outside the draft, not part of it. Source: https://www.w3.org/TR/wcag-3.0/
- Every WCAG 3 requirement used below is marked Developing. None is a requirement anyone must meet. The skills label each "WCAG 3 draft, advisory".
- WCAG 2.2 AA is the standard laws and contracts point to today.

## APCA levels used (APCA's own guidance)

Bronze Simple Mode (Draft, APCA 0.0.98G): https://readtech.org/ARC/tests/bronze-simple-mode/?tn=criterion

| Use | Lc |
|---|---|
| Body text (running text, paragraphs) | 75 minimum, 90 preferred |
| Other content text (labels, nav, captions, buttons) | 60 |
| Large text: over 36 px in Bronze; "36px normal weight or 24px bold" on the official calculator (used) | 45 (90 maximum) |
| Spot text, placeholder, disabled | exempt in Bronze; Lc 30 per Nutshell |
| Solid icons about 5.5 px or larger, focus rings, control borders | 30 |
| Thick focus outline 5 px solid, dividers | 15 (floor; under 15 is invisible) |

APCA in a Nutshell: https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell

Size and weight: APCA weighs both. The apca-w3 font lookup table shows thin weights need far more size at the same Lc (Lc 75: 24 px at weight 300, 18 px at 400, 14 px at 700). The skills read size and weight for every text node and apply the rule "weight under 400 needs the next level up" (inference from that table, not an APCA rule). Source: https://raw.githubusercontent.com/Myndex/apca-w3/master/src/apca-w3.js

Polarity: Lc is signed. Negative means light text on dark. Text and background are not interchangeable. Source: https://git.apcacontrast.com/documentation/README

## Formula (APCA 0.0.98G-4g, as in apca-w3 0.1.9)

Constants: mainTRC 2.4; sRco 0.2126729, sGco 0.7151522, sBco 0.0721750; normBG 0.56, normTXT 0.57, revTXT 0.62, revBG 0.65; blkThrs 0.022, blkClmp 1.414; scaleBoW 1.14, scaleWoB 1.14; loBoWoffset 0.027, loWoBoffset 0.027; deltaYmin 0.0005; loClip 0.1. Source: https://raw.githubusercontent.com/Myndex/apca-w3/master/src/apca-w3.js

## Licence

- apca-w3 0.1.9 on npm: licence field "Limited W3 License". LICENSE.md title "W3 License for Compliant Code Only": web content use only, bans some fields, commercial use needs a signed licence beyond the W3 terms, no changes to core code or constants except porting to another language, the APCA name only for correct implementations, other files AGPL v3. Source: https://raw.githubusercontent.com/Myndex/apca-w3/master/LICENSE.md
- Its colour parser colorparsley is AGPL v3 (npm).
- Both skills are MIT, so neither bundles nor installs apca-w3. The contrast script implements the published formula with the constants unchanged and is checked against the official calculator. Use is web content accessibility checking, inside the licence's stated purpose. Owner to review before release.

## Where APCA and WCAG 2.2 disagree

- Light text on mid tones: on #317CFF, WCAG 2 picks black (5.45:1 against white's 3.84:1); APCA gives black Lc 38.7 and white Lc -70.9, and white reads better. https://webkit.org/blog/16929/contrast-color/
- Same split on #0077CC: white 4.66:1 and Lc -77.1; black 4.51:1 (passes WCAG 2) but only Lc 32.5.
- Dark mode: "WCAG 2.x contrast can not calculate for dark mode correctly". https://git.apcacontrast.com/documentation/README
- Thin and small fonts: WCAG 2 ignores weight; APCA ties Lc to size and weight (lookup table above).
- Mid greys: #767676 on white passes WCAG 2 at 4.54:1 but is Lc 71.6, under the Lc 75 body floor.

Rule the skills follow: never fix a disagreement by flipping to the colour only WCAG 2 prefers (black on mid blue). Move the text or background a step within the project's tokens until both pass, and mark the pair "APCA and WCAG 2.2 disagree".

## WCAG 3 draft outcomes that fit a design QA loop (all Developing, advisory)

- Text size adjustable; Text style readable (size, letter spacing).
- Blocks of text readable; Blocks of text adjustable (line height).
- Keyboard focus appearance: Focus indicator contrast sufficient; Focus indicator size sufficient.
- No visual motion (nothing moving longer than 5 seconds); No flashing over threshold.
- Hue not relied on ("Information is not conveyed by hue alone").
- Graphical object contrast sufficient; Interactive element contrast sufficient.
- Not in the draft: a target size requirement. WCAG 2.2's 2.5.8 (24 px) stays the check.

Source for all: https://www.w3.org/TR/wcag-3.0/

## Official calculators

- https://www.myndex.com/APCA/ (the README calls it the official WCAG3/Silver support version)
- https://apcacontrast.com

## Craft checks source

- https://aiforui.dev/prompts (polish pass, layout shift, keyboard only, cut the slop, rebuild on a scale, simplicity)
- Reference galleries, ideas only: https://transitions.dev , https://beautifului.dev , https://microinteractions.dev

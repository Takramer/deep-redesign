# Contrast and readability

APCA drives the design choices: colours, type sizes and weights come from APCA, because it weighs size, weight and polarity the way people actually see contrast. WCAG 2.2 AA stays the legal floor and must also pass. Some readers on any site have low vision, so this is a reading problem before it is a compliance one.

Status, checked 17 December 2026 (sources in `research/wcag3-apca-notes.md` at the repo root): WCAG 3 is a W3C Working Draft and not a legal standard. Its contrast requirement says the method is "to be determined", so APCA is a candidate method outside the draft, not part of it. WCAG 2.2 AA is what laws and contracts point to. Label every WCAG 3 check "WCAG 3 draft, advisory" and never call it a requirement.

## The levels

APCA's Bronze Simple Mode and the guidance on the official calculator, read as the minimum. Lc is signed: negative means light text on dark. Text and background are not interchangeable.

| What | APCA | WCAG 2.2 AA |
|---|---|---|
| Body text (running text, 80 characters or more in a block) | Lc 75 (90 preferred) | 4.5:1 |
| Other text (labels, nav, buttons, captions) | Lc 60 | 4.5:1, or 3:1 at 24 px, or 18.66 px bold |
| Large text: 36 px, or 24 px bold | Lc 45 | 3:1 |
| Placeholder text | Lc 30 | 4.5:1 |
| Icons, focus rings, field borders | Lc 30 | 3:1 |
| A focus ring 5 px or thicker | Lc 15 | 3:1 |
| Disabled controls | exempt | exempt |

A font weight under 400 needs the next level up: body 90, other 75, large 60. This comes from APCA's font table, where thin weights need far more size at the same Lc; it is this skill's rule, not an APCA one.

## Where the two disagree, and the rule

- Light text on mid tones: white on #0077CC is 4.66:1 and Lc -77, a clear pass; black on it passes WCAG 2.2 at 4.51:1 but is only Lc 32.5.
- Mid greys: #767676 on white passes WCAG 2.2 at 4.54:1 but is Lc 71.6, under the body floor.
- Dark mode, and thin or small fonts, where WCAG 2 ignores weight and polarity.

Never fix a disagreement by switching to the colour only WCAG 2.2 prefers (black on a mid blue). Move the text or the background a step within the project's tokens until both pass, and mark the pair "APCA and WCAG 2.2 disagree" in the report. `contrast.mjs` does this: its fixes keep polarity, come from the project's colour tokens first, and must pass both. When a smaller step than the nearest token passes, it is offered too ("one step, not a token yet"): take it when the token would make dim text the same as main text, and add it to the tokens. When one pair shows on several elements ("same pair on"), fix the token they share, not each element.

A pair shown on purpose as the thing not to do (a pale setting beside the readable one) gets `data-contrast-example` on its container. It then prints as an `example` line, not a FAIL, so the report still names it and the owner can see it was a choice.

## Running it

```bash
node <skill>/scripts/contrast.mjs <url|build-dir> [pages] [--widths=1440,390] [--fails]
```

It scrolls each page, measures every visible text node against the composited colour behind it, and repeats in the dark scheme when the site has one and for the focus, hover and active states of up to 30 controls. One line per pair:

```
FAIL /about 1440+390 light rest p.lede "Muted body text": #767676 on #ffffff, 16px 400 body text. WCAG 2.2 4.54:1 pass (needs 4.5). APCA Lc 71.6 meets 60, fail (needs 75). APCA and WCAG 2.2 disagree. Fix: text --ink-2 #595959 (Lc 84.3, 7.00:1), or set it larger than 36 px.
```

- `check:` lines are text over an image, video or gradient. They are not passes: crop a 3x screenshot where the text actually sits and judge every frame of the image.
- `exempt` lines are disabled controls.
- It also fails WCAG 2.2 1.4.1 (a link in running text told apart by colour alone, under 3:1 against the words around it and with no underline) and 1.4.12 (text cut off once line height, letter and word spacing are raised to the WCAG values).
- Zero pairs measured is a failure, never a pass.
- Limits: a class based dark mode (`html.dark`) is not found, only `prefers-color-scheme`; scrims drawn with `::before` or `::after` are not seen. Check those by eye.

## WCAG 3 draft checks, advisory

All are marked Developing in the draft. Report them; they never fail a gate.

| Draft outcome | How it is checked | Where |
|---|---|---|
| Text style readable | body text under 16 px, any text under 12 px, tight letter spacing (this skill's defaults) | `contrast.mjs` |
| Blocks of text readable | body line height under 1.5 | `contrast.mjs` |
| Hue not relied on | links in prose marked by colour only, even at 3:1 | `contrast.mjs` |
| Focus indicator contrast and size | ring Lc 30 and 3:1; ring under 2 px is worth a look | `contrast.mjs`, `keyboard.mjs` |
| No visual motion | anything still moving after 5 s with motion allowed | `fallbacks.mjs` |
| Graphical object and interactive element contrast | icons and field borders Lc 30 and 3:1 | `contrast.mjs` |

The draft has no target size requirement. WCAG 2.2's 24 px (2.5.8) stays the check, in `align.mjs`.

## Proof the maths is right

`node scripts/contrast.mjs --self-test` checks the formula against APCA's reference values. `node scripts/check.mjs` runs it on `fixtures/a11y/contrast.html`, a page of pairs with known answers, and on a clean page. When the formula or constants change, compare at least three pairs with the official calculator (https://www.myndex.com/APCA/ or https://apcacontrast.com) and write the numbers in the commit.

## Licence

The script writes out the published APCA 0.0.98G-4g formula with its constants unchanged. It does not bundle or install the `apca-w3` package, whose licence ("W3 License for Compliant Code Only") is not MIT and whose colour parser is AGPL. Use is accessibility checking of web content.

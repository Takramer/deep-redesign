# Craft pass

The scripts prove layout, contrast and focus. This pass covers what makes a page feel finished. Each part runs inside the round loop; the order below is the order in a round. Source: the prompts at https://aiforui.dev/prompts, adapted.

## 1. Before any fix, write how it will be checked

One line per fix in the round's working notes: which check, which screen, which width. "`contrast.mjs`, /pricing, 390 and 1440" or "3x crop of the nav toggle, focus state, 768". A fix with no check named is not started. The round report's Checks section quotes the same lines with their results.

## 2. Polish pass

- Look at 390, 768 and 1440, with touch emulation on at 390 and 768, and once on a throttled slow connection (`layout-shift.mjs` sets one up; the Playwright MCP server can too).
- For every fix, save a screenshot before and after at the width where the fault shows, named `<id>-before.png` and `<id>-after.png`, in the round's folder. The report shows them side by side. A fix with no before and after is not shown as done.

## 3. Layout shift

Run `layout-shift.mjs`: it loads each page on slow 4G with the cache off, then clicks and types. Fix shifts at the source:

- reserve the space late content will take (banners, embeds, ads, consent bars)
- set `width` and `height` (or `aspect-ratio`) on every image and video
- `font-variant-numeric: tabular-nums` on figures that change (counters, prices, timers)
- skeletons sized to the content they stand in for, not a generic bar
- a result that opens in place pushes only what is below the control the reader used

## 4. Keyboard only

Tab through every flow, start to finish, with the mouse away: menu, forms, dialogs, tabs, carousels. `keyboard.mjs` reports focus that is lost, trapped, skipped or hidden, names missing, positive `tabindex`, and divs posing as buttons. Fix with real `<button>` and `<a href>`, a `<label>` for every field, and a visible `:focus-visible` ring that passes Lc 30 and 3:1. Never fix it with `tabindex` tricks or by adding key handlers to a div.

## 5. Cut the slop

In the critique, list every tagline, helper text and secondary label that says nothing a reader needs: "Built for teams who care", "Learn more" under a heading that already says it, an eyebrow that repeats the title. Cut them. If a screen stops making sense without them, the layout is the fault: fix the hierarchy (rubric H2, H3) instead of keeping the words.

## 6. Rebuild on a scale

When a design is messy, do not fix screens one by one.

1. List its five biggest hierarchy and density problems, with evidence from `taste.mjs` (gap values, type combinations, colours in use).
2. Lock three scales before touching a screen: spacing (one base unit, about 6 to 8 steps), type (about 5 sizes, each with its line height and weight), colour (a small set of tokens by role: text, muted text, surface, line, accent, each pair checked with `contrast.mjs`).
3. Rebuild each screen from the scales. Anything off scale needs a written reason.
4. Name the blocks that keep coming back (list card, form sheet, empty state) once real screens exist, not before. Give each one sentence: what it holds and where it is used. New screens are then stacks of named blocks.

## 7. Could it be simpler

After each round of fixes, ask of every element touched: does it earn its place? Remove what does not: a wrapper, a second animation, a border that repeats a gap's job, a label the layout already says. Note what was removed in the report.

## 8. Small interactions

Hold every small interaction (a button press, a tab change, a tooltip, a drag handle, a menu opening) to the same points:

| Point | What to state |
|---|---|
| Trigger | what starts it: hover with intent, press, release, focus, scroll |
| Duration | in ms, from the project's motion tokens |
| Easing | the curve, from the project's tokens |
| Keyboard | how it works with keys alone, and where focus goes |
| Touch | the target size, and what replaces hover |
| Reduced motion | what shows instead: an instant change or a fade |

Reference galleries for ideas, never to copy: https://transitions.dev (motion timing and easing), https://beautifului.dev (patterns for AI agent interfaces), https://microinteractions.dev (buttons, tabs, tooltips, drag handles). Cite the study a suggestion came from.

If the project uses shadcn/ui, name the primitive a fix maps to (Dialog, Popover, Tabs, Tooltip, Sheet, Command) so the fix reuses what is there. Suggest; never install a library or component without the owner's yes.

## 9. Words on controls

Copy fails in the same few ways, and a script finds most of them:

- a button that says OK, Submit or Confirm instead of the verb and the thing ("Delete project", "Buy 10 shares of AAPL");
- "Are you sure?" instead of naming what will be lost. If it can be undone, skip the dialog and offer Undo;
- an error that gives a code or "Invalid" instead of what happened and how to fix it;
- one thing with two names ("log in" on one screen, "sign in" on the next). Pick one and write it in the project's glossary;
- a price or figure that leaves the reader to do the math ("$21.66 for each GB"). Say what it means for them ("$64.99 is a lot for 3 GB");
- a line that explains how the product works or why it is good, on a page the reader is already using. Cut it. Keep prices, dates, who gets what, and what can't be undone;
- a link where the next step deserves a button, or two loose links where a menu would do;
- a line that only makes sense beside the one above it. Read each line alone, as a stranger;
- a label that changes while it works and resizes its button. Hold the width, and keep the accessible name.

Checkers, if installed: `find ~/.claude -name 'check-ux-writing.mjs' -o -name 'check-interaction-states.mjs'`, then `node <checker> <src folder>`. They read source and change nothing. Both are heuristics: a proper name reads as Title Case, and a ring removed from a heading that only script can focus is fine. Judge each finding; the product's own voice and casing rule win. From [batuhankarasakal/Skills](https://github.com/batuhankarasakal/Skills) (MIT).

If a screen asks for a yes, takes money, sends something, can fail, or shows an ad, use the `agent-asks` skill if it is installed: it lists the slots each of those screens must fill.

## 10. When the work is in a Figma file

A screenshot resolves variables, so it hides what is wrong underneath. After each batch, run a script over the file, not only over a picture of it:

- every fill and stroke is bound to a variable, and its stored fallback colour matches that variable (`variable.resolveForConsumer(node).value`; a hand-typed black fallback is the usual fault);
- every text node uses a text style;
- icon stroke weight follows icon size;
- "clip content" is on only where something is meant to be cut;
- buttons match the size, radius and padding rules.

Print a count per line and what was fixed.

Draw the screens in Figma from the running site with a script, after the code is settled, so one command redraws them. A Figma file fixed by hand falls behind on the next change. Keep only current work in a file someone will be shown.

## 11. The footer

The last thing a reader sees is usually the least designed. Give it the same care as the hero: one idea, the contact action in reach, and complete with motion off. References, to study and not to copy: letters that stretch (normalisboring.es), frosted glass over a photograph (deltacafes.com), a background revealed behind the page (zenarate.com), stepped blocks (virugroup.com), photographs on hover over a large wordmark (agencyhabitat.com; give touch and keyboard another way in).

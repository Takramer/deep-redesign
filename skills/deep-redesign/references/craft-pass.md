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

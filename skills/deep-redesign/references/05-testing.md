# Phase 5. Testing and refinement

Three kinds of proof, in rising order of value. Report which kind you have, in those words.

| Kind | Proves | Does not prove |
|---|---|---|
| Automated gates | Layout holds, fallbacks work, timings match the spec | That anyone can find or judge anything |
| Simulated readers | Likely friction, missing information, copy that confuses | That real people behave that way |
| Real readers | The site works for the people it is for | Much, with fewer than five |

## 1. Automated gates

Run all of them before every merge, in chromium, webkit and firefox. They are in `scripts/`.

**No vacuous passes.** A check that found nothing to check has not passed. A page that failed to load has no overlaps; a selector that matched nothing has no clipped text; an empty sitemap has no sideways scroll. Read the count each script prints (pages, elements, stops) and treat zero as a failure unless zero is what the page should have. The same holds for every claim in a report: "all images have alt text" on a page with no images proves nothing.

- **Widths** (`widths.mjs`): 11 widths from 320 to 1920, scrolled top to bottom with real scrollbars. Name the lines that must stay on one line (a big headline, an email address) with `--hold` so they fail if they wrap.
- **Alignment** (`align.mjs`): the faults a person finds at 400% zoom. Its header lists each kind and every finding names its fix. Run it with `--shots` and look at the outlined screenshots, because a script cannot judge rhythm or taste. A `centre` finding is a prompt to look, not a verdict: perception outranks box maths (rubric O1). Mark a deliberate nudge with `data-optical="what it corrects"` and the check skips it.
- **What the scripts cannot see.** A play triangle shifted toward its point, a circle overshooting a square, capitals on an image's top edge, a large heading hung on its stem: these are optical and need eyes at 3x (taste rubric O1).
- **Fallbacks** (`fallbacks.mjs`): script off, reduced motion and 400% zoom (a 320 by 200 view). Fail on sideways scroll, on any image left invisible by a reveal that waits for script, and on anything still animating 2 s after load under reduced motion.
- **Keyboard** (`keyboard.mjs`): tab through each page. Every stop needs a name, a visible focus ring and a place on screen. Nothing may be skipped, and focus must not be lost or leak out when a menu or dialog opens and closes. Then tab through every flow by hand ([craft-pass.md](craft-pass.md) section 4).
- **Contrast** (`contrast.mjs`): every text, icon, ring and border pair, in light and dark, at rest and in focus, hover and active. APCA level first, WCAG 2.2 AA as the floor; a pair where they disagree is fixed within the tokens, never by switching to the colour only WCAG 2.2 prefers ([contrast.md](contrast.md)).
- **Layout shift** (`layout-shift.mjs`): slow 4G with the cache off, then after clicks and typing. Fix at the source ([craft-pass.md](craft-pass.md) section 3).
- **Motion** (`motion-trace.mjs`): sample the moving value every frame and compare its run time and shape with the spec.
- **Craft pass.** Write how each fix will be checked before making it, polish at 390, 768 and 1440 with touch and a slow connection, keep a before and after shot per fix, and ask whether it could be simpler ([craft-pass.md](craft-pass.md)).
- **Do not trust a run on a loaded machine.** Frame-timing checks fail at random when other work is running. If a timing check fails, rerun only the failing traces on a quiet machine, then run the same trace on the commit before your change. Only a failure that appears with your change and not before it is yours.
- **Check the current build.** Serve the folder you just built, or start a fresh preview. A long-running preview server once kept an old build, and a day of checks ran against it. Never rebuild the folder while a check is reading it.

## 2. Simulated readers

Phase 1's `persona-researcher` wrote one agent per persona into the project, at `.claude/agents/reader-<slug>.md`. Run all five in parallel against the preview or the live site, each writing to `redesign/reports/<round>/<slug>.md`. (Without project agents, run the plugin's generic `simulated-reader` agent five times, once per profile.) Each agent:

- reads only its own profile and the test script,
- uses `scripts/reader.mjs` the way its reader would (a screen-reader user gets the accessibility tree and headings, a low-vision reader gets reflow at 320 px and zoomed screenshots, a skimmer gets text and links),
- starts at the home page and follows only links it could find, never a URL from the source,
- counts its time against the profile's budget and marks each task Pass, Slow or Fail, quoting the page text that decided it,
- never invents a stat and never edits the site,
- writes a short report with a verdict, the task table, up to five greats, up to five fixes, and only truly blocking problems under "Critical".

Simulated readers rarely find anything critical on a site that passed the gates, but their top asks (a fact the first look misses, a missing link, two menu items that lead to the same page) make a good next round. Treat this as a cheap pre-test, not as the test.

### First-time users, for anything with a flow

Readers read; products also get used. When the site has a sign-up, a form, a checkout or an app behind it, send agents through it in a real browser (Playwright), from the landing page to the first success. One agent per behaviour, and only the behaviours that fit:

| First-time user | What it does |
|---|---|
| Impatient | skims, presses the first button, leaves at the first error |
| Skeptic | reads pricing, terms and privacy before signing up |
| On a phone | 375 px, touch, slow connection |
| Second-language reader | does only what the words on screen literally say |
| Breaker | pastes junk, goes back mid-flow, double-clicks everything, reloads halfway |

Each one takes a screenshot at every moment of doubt and quotes the text that caused it. Merge the reports into one list ordered by how many of them hit the same thing, fix it, then send the same agents through again. Use a local or test build with test accounts and test payments, never real users' data. Three behaviours cover most sites; all five are for a launch.

## 3. Real readers

Five people, one per reader type, 30 minutes each. Use `templates/test-kit.md`:

1. A five-second first look: what is this, who is it for?
2. Task 1: find the work that fits a role or need.
3. Task 2: judge the work: what is good, what is unclear?
4. Task 3: get in touch.
5. Wrap-up questions.

Write pass marks before the sessions (for example: Task 1 passes if found in under 60 seconds without help). Log every problem with the session, the page and the quote. After all five, fix what stopped a task before building anything new.

## 4. Analytics

After about two weeks of visits, read the analytics once: which pages people open, on which devices, where they stop. Deepen what they read and cut what they skip. Then read monthly. Use a privacy-friendly counter and check it is actually counting on the live site.

## 5. Counter-arguments

End each test report with a short section that argues against its own result: who ran the checks (if the builder did, say so), what the sample was, what was not tested. If the owner's review stood in for user testing, say so plainly: the owner is one reader and the client.

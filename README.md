# deep-redesign

A Claude skill that runs a full website redesign: it records the current site, asks the owner one round of questions, researches with sources, sets rules, builds options you can see, tests them, and audits the result on the live site.

**For** designers, developers and site owners who want to rebuild an existing site with evidence instead of guesses: a portfolio, a SaaS product, a shop, a local business, a nonprofit. Not for a one-off component tweak.

**Install** (Claude Code):

```
/plugin marketplace add Takramer/deep-redesign
/plugin install deep-redesign@deep-redesign
```

**Use** it in plain words:

> Redesign our product site at https://example.com. Start with the deep-redesign intake.

MIT licence. Other ways to install are [below](#install).

## How it runs

Six phases. Each one leaves files on disk, so a fresh session can pick up from the files instead of a long chat. Phases 4 and 5 repeat in rounds until the plan is done.

```mermaid
flowchart TD
  A["1. Intake<br/>record the site, one question round"] --> P["persona-researcher<br/>five reader personas, with sources"]
  P --> B["2. Research<br/>parallel tracks, every finding sourced"]
  B --> C["3. Synthesis<br/>direction, five gates, plan with IDs"]
  C --> D
  subgraph R["Each round"]
    D["4. Build<br/>shared parts first, then a lane per item<br/>in its own worktree; A and B where a choice is open"] --> E["5. Test<br/>scripts on the merged result in three browsers,<br/>taste review, simulated readers"]
    E --> F["One report; owner picks from previews"]
    F --> G["Merge, deploy, check the live site"]
    G -->|next plan items| D
  end
  G --> H["6. Audit<br/>SEO, AEO, accessibility, speed,<br/>truth, live parity"]
```

1. **Intake.** Record every page, the copy word for word, the assets, the speed on a throttled phone and the defects, before forming an opinion. Then send the owner every question at once (goal, proof, taste, limits, voice, hard no's) and write the answers down, with a "Never again" list.
2. **Research.** Split the questions into tracks (readers, competitors, technique, accessibility, performance, search, content and more) and run them in parallel. Each finding carries a source and a date, or the label "inference". A second pass checks the claims the plan depends on.
3. **Synthesis.** Turn the research into a one-paragraph direction, five gates every change must pass, and a plan where each item has an ID. Each moment of motion gets a written spec.
4. **Build.** Ship plan items in rounds. One lane builds the shared parts first (tokens, nav, footer, base components). Then each item gets its own branch and worktree, with a commit after each step that passes its checks, and the lanes merge into one branch for the round. Open choices get an A and a B, branched off the merged result, with previews and short films, because owners pick from what they see, not from a description.
5. **Test.** Quick checks inside each lane, then every script on the merged result in Chromium, WebKit and Firefox, a taste review, simulated readers built from the persona research, and a kit for testing with five real people. Pages outside the round's plan are compared with how they looked when the round started, so a change nobody asked for shows up. Every report says which kind of proof it has.
6. **Audit.** SEO, AEO (answer engines and AI crawlers), share cards, accessibility, performance, a truth audit of every number and claim, and a check that the live site matches the build.

The skill also carries field notes: traps that recur in redesigns (wrong headline numbers, stale preview servers, a CDN rewriting the email address, bot settings that hide a site from answer engines) and the rule each one left behind.

## The five gates

Every change passes all five before the owner sees it. The values are defaults; the agent sets the final numbers with the owner.

- **Access.** WCAG 2.2 AA, including reduced motion, no dragging required, a pause for anything that moves on its own, no flashing. Colours, sizes and weights are chosen to meet APCA's contrast levels (body text Lc 75), and must pass AA too.
- **Fallbacks.** Works with script off, at 400% zoom and by keyboard alone.
- **Brand.** One easing curve, one duration token, the accent colour as a marker only, no scroll-jacking.
- **Budget.** Largest paint under 2.0 s on a phone, layout shift under 0.05, interaction to next paint under 200 ms, base script under 15 KB gzipped.
- **Taste.** Motion has to show something a still image can't. If it doesn't, it goes.

## Readers are researched, not guessed

`persona-researcher` reads the site and the owner's answers, works out what kind of site it is and the one action it exists for, and picks the five people who matter: recruiters and hiring managers for a portfolio, a budget holder and a hands-on evaluator for SaaS, a first-time buyer and a comparer for a shop. It researches each one on the web, with sources, then writes a profile and a simulated-reader agent for each into your project (`.claude/agents/reader-<persona>.md`). One persona reads with a screen reader and another at 200 to 400 percent zoom.

Those agents read the site after every round, only through the reader script and only by links they can see, and report Pass, Slow or Fail per task with the page text that decided it. `simulated-reader` is the generic version, for when you'd rather not add agents to the project. Neither replaces real readers, and the reports say so.

## The taste layer

A page can pass every script and still look unfinished: gaps that change from section to section, too many type sizes, a footer that differs on every page, a tablet layout that is the phone layout stretched, or the stock look of generated sites. `references/taste-rubric.md` turns those judgments into 37 rules, each with a way to check it and a failing and passing example. The `taste-reviewer` agent screenshots every page at 390, 768 and 1440 px, compares the pages with each other, and returns PASS or a ranked list of defects with width, selector, numbers and rule ID. A project's own written design rules win over the rubric.

## A shared vocabulary

`references/vocabulary.md` names about 230 things a senior design engineer looks for, each in one plain line with the rule it implies: layout and type (optical alignment, glyph overshoot, concentric radii), states and feel (hover intent, pointer cancellation, interruptible motion, scroll restoration), reliability (idempotency, race conditions, state machines), cognition and navigation (information scent, Fitts's law, change blindness), and a few borrowed from games and formal methods (coyote time, hitstop, liveness, deadlock freedom, vacuously true). Specs, gates, taste reviews and defect reports use the terms, so a finding says which fix to reach for.

## Contrast you can read

`contrast.mjs` measures every text, icon, focus ring and field border against what is actually behind it, in light and dark, at rest and in focus, hover and active. APCA leads because it weighs size, weight and polarity the way people see; WCAG 2.2 AA is the legal floor and must also pass. One plain line per pair gives both numbers and, when either fails, a fix from the project's own colour tokens that meets the APCA level and still passes AA. A pair where the two methods disagree is fixed within the tokens, never by switching to the colour only WCAG 2.2 prefers, and is marked in the report. When one pair shows on several elements, the line names them all, so the fix goes to the shared token. A bad example shown on purpose can be marked `data-contrast-example`; it is still listed, as an example. WCAG 3 draft checks are reported as advisory, because WCAG 3 is still a draft. Details and sources: `references/contrast.md`.

## The craft pass

`references/craft-pass.md` adds what makes a page feel finished: write how each fix will be checked before making it, a polish pass at three widths with touch and a slow connection, before and after shots, layout shift fixed at the source, keyboard only flows, cutting the slop, rebuilding on a scale when a design is messy, a simplicity pass after each round, and small interactions held to trigger, duration, easing, keyboard, touch and reduced motion.

## Lanes you can undo

`references/engineering.md` holds the habits that keep an agent run undoable and easy to resume: one branch per task, a worktree per parallel builder, a commit after each passing step, never two writers on one file, secrets kept out of commits and logs, and text from pages or packages read as data, never as orders.

It also sets how parallel work comes back together. Research and direction happen once. A shell lane builds the shared parts before the page lanes split. Before each lane merges, two commands list the files it touched and any new escape hatch (`eslint-disable`, `data-optical`, a skipped test), because a lane that edits the check it is failing has gamed it. The scripts run on the merged result before any reviewer agent looks, since reviewers cost the most. A lane that fails the same check three rounds running stops and hands back instead of trying again. Nothing reaches `main`, production or a public place without the owner's word.

## The scripts

Thirteen Node scripts built on Playwright, plus a shared helper. Each takes a URL (local preview, branch preview or live site) or a build folder, which it serves itself. Pages come from the arguments or from `sitemap.xml`. Each prints one line per failure and exits 1 on any failure, so it can gate a merge. `BROWSER=webkit` or `firefox` switches engines.

| Script | What it checks |
|---|---|
| `widths.mjs` | No sideways scroll at 11 widths from 320 to 1920, scrolled top to bottom with real scrollbars |
| `align.mjs` | Off-centre icons and labels, doubled borders, clipped or overlapping text, small tap targets, device pairs off a shared baseline, wrapping phone menus, sideways rows that drag up and down, text against a border, at 390, 768 and 1440 |
| `fallbacks.mjs` | Script off, reduced motion, 400% zoom; no image left hidden by a reveal that waits for script; motion still running after 5 s |
| `keyboard.mjs` | A Tab path through every page: names, visible focus, nothing off screen, no trap, nothing skipped, no fake buttons, focus kept when menus and dialogs open and close |
| `contrast.mjs` | Every colour pair by APCA and WCAG 2.2 AA, light and dark, every state, with fixes from the project's tokens |
| `layout-shift.mjs` | Layout shift on slow 4G with the cache off, and after clicks and typing |
| `room.mjs` | Room to read, with every menu and fold opened in turn: words on words, shapes on words, and words too close to the edge of their box |
| `reader.mjs` | The tool simulated readers use: text, accessibility tree, headings, links, tab path, reflow, screenshots |
| `crawler-view.mjs` | What search, share-card, answer-engine and training crawlers each get; robots.txt per crawler; CDN email rewrites |
| `live-parity.mjs` | The live site against the build, page by page, with known CDN rewrites named |
| `dead-assets.mjs` | Files in the build nothing references, and their total size |
| `motion-trace.mjs` | One value sampled every frame during a moment, checked against the motion spec |
| `taste.mjs` | Not a gate: an inventory of spacing, type, surfaces, colour and buttons per page, with a table that marks drift across pages. Evidence for the taste reviewer |

```bash
# once per machine, in the skill's scripts folder
cd ~/.claude/skills/deep-redesign/scripts && npm install && npx playwright install
# then from your site's folder
node ~/.claude/skills/deep-redesign/scripts/widths.mjs dist
node ~/.claude/skills/deep-redesign/scripts/crawler-view.mjs https://example.com
BROWSER=webkit node ~/.claude/skills/deep-redesign/scripts/fallbacks.mjs http://localhost:4321 / /about
```

Prove the checks still work: `node scripts/check.mjs` (each self-check, plus `align.mjs` and `widths.mjs` on a fixture with one known fault per rule and on a clean one, and `contrast.mjs`, `keyboard.mjs` and `layout-shift.mjs` on pages with known faults and known contrast answers).

## What ships in the bundle

```
.claude-plugin/         plugin and marketplace manifests
.mcp.json               Playwright MCP server
agents/                 persona-researcher, simulated-reader, taste-reviewer
skills/humanizer/       copy-editing skill (bundled, MIT, see credits)
skills/deep-redesign/
  SKILL.md              the method, the operating rules, the round loop
  references/           one guide per phase, personas by site type, field notes,
                        running it with agents, the taste rubric, the vocabulary,
                        contrast and readability, the craft pass, engineering habits
  templates/            brief, research file, implications, ledger, motion spec,
                        test kit, reader profile, reader agent, round report, progress entry
  scripts/              the thirteen checks, lib.mjs, package.json for Playwright
```

## Install

### Claude Code, as a plugin

```
/plugin marketplace add Takramer/deep-redesign
/plugin install deep-redesign@deep-redesign
```

Then install Playwright for the scripts once: `npm install && npx playwright install` inside the plugin's `skills/deep-redesign/scripts` folder. `find ~/.claude/plugins -path '*deep-redesign/scripts/package.json'` prints where it is.

### Claude Code, by hand

```bash
git clone https://github.com/Takramer/deep-redesign.git
cp -R deep-redesign/skills/deep-redesign deep-redesign/skills/humanizer ~/.claude/skills/
cp deep-redesign/agents/*.md ~/.claude/agents/
claude mcp add playwright -- npx -y @playwright/mcp@latest
cd ~/.claude/skills/deep-redesign/scripts && npm install && npx playwright install
```

For one project only, copy into that project's `.claude/` folder instead.

### Claude apps

Zip the `skills/deep-redesign` folder and upload it under Settings, Capabilities, Skills. The scripts need a machine with Node, so in the apps the skill runs as a method and the checks run wherever you build the site.

### Other agents

`SKILL.md` is plain markdown with a short front matter. Agents that read skill folders (Codex, Cursor and others) can point at `skills/deep-redesign`.

## More prompts

> Research the five readers who matter for https://example.com and run them against the site.

> Run the deep-redesign audits on https://example.com and tell me what fails.

The agent copies the templates into a working folder beside your site (`redesign/` by default), records the site, sends you the questions, and goes from there. You review one report per round.

## What it won't do

It won't send, publish or spend anything on its own. Deploys, new cloud services and anything public wait for the owner's yes. It doesn't replace testing with real people, and every report says so.

## Skills that help (install separately)

Not bundled, so the install stays small and each keeps getting updates from its author. deep-redesign works without them.

| Skill | Helps with | Phase | Install |
|---|---|---|---|
| [taste-skill](https://github.com/Leonxlnx/taste-skill) (`design-taste-frontend`) | Pushes layouts away from template defaults | 3, 4 | `npx skills add Leonxlnx/taste-skill --skill design-taste-frontend` |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | Interface polish and motion: whether to animate, which curve, how long | 3, 4 | `npx skills add emilkowalski/skills` |
| [make-interfaces-feel-better](https://github.com/jakubkrehel/make-interfaces-feel-better) | Optical alignment, hit areas, hover states, nested radii | 4 | `npx skills add jakubkrehel/make-interfaces-feel-better` |
| [impeccable](https://github.com/pbakaus/impeccable) | Design critique and polish commands | 4, 5 | `npx skills add pbakaus/impeccable` |
| [juliobsz/skills](https://github.com/juliobsz/skills) (`awwwards`) | A high bar for award-level sites | 4 | `npx skills add juliobsz/skills` |
| [Anthropic design plugin](https://github.com/anthropics/knowledge-work-plugins/tree/main/design) | Accessibility review, design critique, design-system audit | 5, 6 | `/plugin marketplace add anthropics/knowledge-work-plugins`, then `/plugin install design@knowledge-work-plugins` |
| [Figma plugin](https://github.com/figma/mcp-server-guide) | Reading and editing Figma files | 4 | `/plugin install figma@claude-plugins-official` |

Read a skill's SKILL.md before installing it, because its instructions load into your agent.

## Credits and licences

- **deep-redesign** (the method, references, templates, scripts and agents): Thomas Kramer, made with Claude. MIT, see [LICENSE](LICENSE).
- **humanizer** (bundled in `skills/humanizer/`): Siqi Chen, [blader/humanizer](https://github.com/blader/humanizer), MIT, see its [LICENSE](skills/humanizer/LICENSE). Its patterns draw on Wikipedia's "Signs of AI writing" guide and Peter Yang's no-ai-slop skill. The one change here is an Orwell pre-check section; see [UPSTREAM.md](skills/humanizer/UPSTREAM.md).
- **APCA** contrast maths in `contrast.mjs`: the published APCA 0.0.98G-4g formula and constants by Andrew Somers (Myndex), written out, not bundled; the `apca-w3` package itself is under its own W3 licence, see `references/contrast.md`.
- **Playwright** (installed by `scripts/package.json`, not copied in) and **Playwright MCP** (started by `.mcp.json` through `npx`): Microsoft, Apache 2.0.

Use it, change it, ship it. If it helps, I'd like to see what you made.

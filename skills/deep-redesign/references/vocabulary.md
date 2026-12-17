# Vocabulary

The words a senior design engineer uses to name what they see. Use them in briefs, specs, motion notes, defect reports and taste reviews, so a fault points at its fix.

Where each part earns its keep in this method:

| Phase | Sections to reach for |
|---|---|
| 1. Intake | Polish and quality (squint test, layout shift, dark mode parity), Navigation and structure, Copy: name what is broken on the current site |
| 2. Research | HCI and cognition, UX principles and laws, Information scent and foraging: frame reader findings |
| 3. Synthesis | Borrowed terms, Interaction and motion, State and continuity: gates and motion specs say "interruptible", "reduced motion", "liveness", not "smooth" |
| 4. Build | Components and states, Interaction feel, Responsive, Architecture: every state built, every edge case named |
| 5. Test | Polish and quality, Accessibility, and Vacuously true: no check passes on nothing |
| 6. Audit | Layout shift, perceived performance, progressive enhancement, graceful degradation |

The taste rubric's rules and `taste-reviewer`'s reports use these terms; a defect names the term, the width, the selector and the number.

## How to use these words

- **Name the fault, then give the numbers.** "No hover intent: the menu closes when the pointer crosses the 8 px gap at 1440" beats "the menu feels janky". A named fault points at its fix.
- **Pair the term with plain words the first time** in anything the owner reads. The term is for precision, not for show.
- **A term is a claim.** Writing "optimistic UI" in a spec means the rollback path exists too. Writing "deadlock-free" means you checked every state has an exit.
- **Don't decorate.** If no term fits, describe what you saw. Never force a word from this list onto a thing it does not name.

## Borrowed from games and formal methods

These come from other fields but name real interface problems.

- **Coyote time** — a short grace window after the moment an input stops being valid, so a near-miss still counts. On the web: a submenu that stays open 150–300 ms after the pointer leaves, a swipe that still commits just past its threshold, a double-click window. Check: near-misses at the edge succeed.
- **Hitstop** — a brief hold (a few frames) at the moment of impact so the hit reads. On the web: a pressed button that holds its pressed state one or two frames before the next screen, a toggle that settles before the panel moves. Use sparingly; it is felt, not seen.
- **Impact frame** — the single frame that sells a moment (a flash, a scale peak, a colour swap). The one frame of a motion a still screenshot should be able to show. If the moment has no impact frame, it may not need motion.
- **Perceived latency** — how long an action feels, not how long it takes. Fix with instant acknowledgement (press state under 100 ms), progress that moves, and content that streams in order.
- **Optimistic UI** — show the result before the server confirms it. Only with a rollback: on failure, restore the old state and say what happened in place. Never for money, deletes others can see, or anything that can't be undone.
- **Graceful degradation** — build the full experience, then make sure it still works with less (no script, old browser, slow network, no GPU). The page loses polish, never content or function.
- **Progressive disclosure** — show what most people need now; put the rest one step away (a details element, a "more" link, an advanced tab). Heavy information is grouped and collapsed, not shrunk.
- **Information scent** — how well a link's words predict what is behind it. Weak scent makes readers back out. Check: a reader can guess each page's content from the link that leads there.
- **Liveness** — "something good eventually happens". Every loading state ends in content or an error; every queued action finishes or fails visibly; no spinner can spin forever. Give every wait a timeout and a message.
- **Deadlock freedom** — no state the reader can enter but not leave. Every modal closes by Escape and a visible control, every wizard step can go back, every error offers a next step, every focus trap releases.
- **Linearizability** — every change appears to happen at one instant, in one order that every view agrees on. On the web: two tabs, an optimistic update and a server push never disagree about the latest state; the last write shown is the last write saved.
- **Vacuously true** — a check that passes because it had nothing to check. "No overlaps found" on a page that failed to load; "all images have alt text" on zero images; a selector that matched nothing. Every check reports how many things it looked at, and zero is a failure unless zero is expected.

## Layout and spacing

- **Grid system** — columns, gutters and margins every block snaps to. Edges line up across sections.
- **8 pt spacing scale** — spacing values from one scale (4, 8, 12, 16, 24, 32, 48, 64…). No one-off values.
- **Whitespace / negative space** — empty space that groups, separates and gives weight. Not leftover.
- **Proximity / grouping** — related things sit closer to each other than to anything else.
- **Alignment** — shared edges and centres; every element lines up with something.
- **Optical alignment** — align what the eye sees, not the bounding box. Arrows shift toward their point, round shapes overshoot flat ones, text aligns on cap height and baseline.
- **Visual rhythm** — repeated, predictable intervals of space and size, broken only on purpose.
- **Density** — how much fits on a screen. Match it to the task (a dashboard is dense, a landing page is not).
- **Content max-width** — wide screens are bounded; text and layouts stop growing at a set width.
- **Gutters / margins** — the space between columns and around the page; fixed per breakpoint.
- **Bento grid** — a grid of tiles of different sizes. Each tile earns its size; not a default for every page.
- **Sticky elements** — headers, sidebars or bars that stay in view. Each costs reading space; keep them short.
- **Layering / z-index scale** — a small named set of layers (base, raised, dropdown, sticky, overlay, modal, toast). No `z-index: 9999`.
- **F-pattern / Z-pattern scanning** — how readers skim text-heavy (F) and sparse (Z) pages. Put what matters where the eye lands.
- **Above the fold** — what shows before any scroll. It says what this is and what to do next.

## Typography

- **Type scale** — a small set of sizes from one ratio. Few sizes, clear steps.
- **Line height / leading** — tighter for large type, looser for body (about 1.4–1.6).
- **Tracking / letter-spacing** — tighten large type slightly, loosen small caps and labels.
- **Kerning** — spacing between specific letter pairs; fix by hand in logos and large headings.
- **Measure / line length** — 45–75 characters for body text.
- **Font pairing** — one expressive face at most, a quiet workhorse beside it.
- **Weight contrast** — hierarchy from weight steps that are far enough apart to see.
- **Tabular numerals / tabular figures** — equal-width digits for tables, prices, timers and anything that changes in place (`font-variant-numeric: tabular-nums`).
- **Optical sizing / optical size** — letter shapes drawn for the size they're shown at; use a font's `opsz` axis when it has one.
- **Variable fonts** — one file, many weights or widths; fewer requests, finer steps.
- **Text wrap balance / pretty** — `text-wrap: balance` for headings, `pretty` for paragraphs; no lonely last words.
- **Widows / orphans** — a single word or line stranded at the end or start of a block or column.
- **Truncation / line clamp** — cut long text with an ellipsis and a way to see all of it (title attribute, expand, detail page).
- **Overline labels / small caps** — small uppercase labels above headings; real small caps, tracked out, not scaled-down capitals.
- **Vertical rhythm** — line heights and gaps that share a base unit so text blocks line up down the page.
- **Glyph overshoot** — round and pointed letters (O, A) extend past the baseline and cap height so they look the same size as flat ones. Do the same for icons and shapes.
- **Baseline alignment** — text side by side shares a baseline, even at different sizes.

## Colour

- **Semantic colour tokens** — colours named by job (`text-muted`, `border-hairline`, `bg-danger`), not by value.
- **Neutral ramp** — a stepped set of greys from page to ink.
- **Tinted neutrals** — greys with a trace of the brand hue so they sit with it.
- **Accent colour / 60-30-10 rule** — roughly 60% dominant, 30% secondary, 10% accent. The accent marks; it does not wash.
- **Contrast (APCA Lc and WCAG ratio)** — APCA Lc weighs size, weight and polarity: Lc 75 for body text, 60 for other text, 45 for large text (36 px, or 24 px bold), 30 for icons and rings. WCAG 2.2 AA is the floor: 4.5:1 for text, 3:1 for large text and UI parts. See contrast.md.
- **OKLCH / perceptual uniformity** — a colour space where equal steps look equal. Build ramps in it.
- **Dark mode elevation** — in dark mode, higher surfaces get lighter, not shadowed.
- **Colour-blind safe palettes** — states and series stay apart for deuteranopia, protanopia and tritanopia.
- **Gradients / mesh gradients** — written out stop by stop as tokens; never improvised per screen.
- **Overlays / scrims** — a tint behind text on images so contrast holds on every frame of the image.
- **Saturation discipline** — few saturated colours, kept for meaning.

## Depth and surface

- **Elevation scale** — a few named levels of depth, each with one shadow.
- **Layered shadows** — two or three soft shadows stacked read more real than one big blur.
- **Inset highlights** — a 1 px light line on a top edge that suggests a lit surface.
- **Border vs shadow separation** — pick one way to separate surfaces per level; not both.
- **Hairline borders** — 1 px (or 1 device pixel) lines, quieter than text.
- **Corner radius scale** — a few named radii; none invented per component.
- **Concentric radii** — inner radius = outer radius − padding, so nested corners stay parallel.
- **Corner smoothing / squircles** — a continuous curve instead of a circle arc at the corner.
- **Background blur / glass** — blur behind a surface. Contrast must hold over every possible background.
- **Noise / grain** — fine texture that breaks up flat colour and banding.
- **Dividers vs spacing** — use space to separate first; add a line only when space can't.
- **Figure-ground relationship** — what reads as the object and what reads as the background; never ambiguous by accident.
- **Visual weight** — how strongly something pulls the eye (size, contrast, colour, density). A heavy shape takes less space than a light one to balance.

## Components and states

- **Design tokens** — named values (colour, type, space, radius, motion) shared by design and code.
- **Component variants** — a fixed set of sizes and styles per component; no one-offs.
- **Interaction states** — default, hover, focus, active (pressed), disabled, and where needed selected and loading. Every interactive thing has all that apply.
- **Empty states** — what a list, search or screen shows with nothing in it: why it's empty and the next step.
- **Loading states / skeleton screens** — placeholders shaped like the coming content, so nothing jumps when it lands.
- **Error states** — say what happened, in place, and how to fix it. Keep what the reader typed.
- **Success states** — confirm the action and show the result or the next step.
- **Overflow / long-content states** — the longest name, the 300-character title, the 10,000-row table. Test with real extremes.
- **Button hierarchy** — one primary action per view; secondary and tertiary step down.
- **Touch targets (44 pt)** — 44 × 44 pt (Apple) or 48 dp (Android); WCAG 2.2 floor is 24 × 24 CSS px.
- **Focus rings** — visible on `:focus-visible`, at least Lc 30 and 3:1 against what is behind them; never removed without a replacement.
- **Inline validation** — check a field when the reader leaves it, not on every keystroke; never before they've typed.
- **Input masks** — format as the reader types (card numbers, dates), without blocking paste or fighting the cursor.
- **Toasts / snackbars** — brief, non-blocking messages. Never the only record of an error; long enough to read; one undo at most.
- **Modals / sheets / drawers / popovers** — modal blocks the page; sheet and drawer slide from an edge; popover anchors to its trigger. Each closes by Escape and returns focus.
- **Tooltips** — a short label on hover and focus; never hold essential information or controls.
- **Command palette** — a keyboard-first search of every action (⌘K).
- **Segmented controls / tabs** — a few peer options or views; the selected one is obvious without colour alone.
- **Combobox / typeahead** — a text field with a filtered list; arrow keys, Enter and Escape behave as expected.
- **Stepper / wizard** — a task split into ordered steps with progress shown and Back always available.
- **Chips / badges / tags** — small labels for status, filters or counts; not buttons unless they act.
- **Data tables** — aligned columns, tabular numerals, sticky header, sort and a responsive plan.
- **Pagination / infinite scroll** — pages when readers need to find their place again; infinite scroll only with scroll restoration and a reachable footer.
- **Avatars / fallbacks** — initials or a shape when the image is missing or slow.
- **Icon stroke weight / icon grid** — one icon family, one stroke weight, drawn on one grid.

## Interaction and motion

- **Microinteractions** — small responses to a single action (a toggle sliding, a check drawing in).
- **Easing curves** — how motion speeds up and slows down. One shared curve per project.
- **Spring physics / spring animation** — motion driven by stiffness and damping instead of a fixed time; settles naturally and can take over a gesture's speed.
- **Duration scale** — a few named durations (fast, base, slow); UI motion mostly 150–300 ms.
- **Stagger** — items in a group start one after another by a small, fixed delay.
- **Enter / exit choreography** — what moves first, what follows, and exits faster than entrances.
- **Shared element transitions** — an element moves from one view to its place in the next (View Transitions API).
- **Layout animation** — animating size and position changes when the layout shifts, instead of jumping.
- **Interruptible animation** — a new input can stop or reverse a motion mid-flight without waiting for it to end.
- **Velocity continuity** — when a gesture ends and an animation takes over, it keeps the gesture's speed; no jolt.
- **Frame interval stability** — frames arrive at an even pace; one dropped frame is more visible than a slightly lower rate. Animate `transform` and `opacity`.
- **Press feedback / scale on tap** — a pressed control shrinks slightly (about 0.97) or darkens at once.
- **Hover intent** — wait for the pointer to settle (or slow) before opening on hover, and allow a path to the submenu.
- **Direct manipulation** — act on the object itself (drag it, pinch it), with feedback that tracks the finger.
- **Drag and drop affordances** — a handle, a lifted state, a drop target that lights up, and a keyboard way to do the same thing.
- **Gestures** — swipe, pinch, long-press; always with a visible alternative.
- **Scroll-linked animation** — motion tied to scroll position (`animation-timeline: scroll()`); never hijacks the scroll itself.
- **Haptics / haptic feedback** — a short vibration that confirms a physical-feeling action on touch devices; rare and meaningful.
- **Undo over confirm** — let the action happen and offer undo, instead of asking "are you sure?" first. Confirm only what undo can't reverse.
- **Reduced motion** — honour `prefers-reduced-motion`: replace movement with an instant change or a short fade.
- **Object permanence** — things don't vanish and reappear somewhere else without a visible path; an item that moves shows where it went.
- **Spatial continuity** — screens keep a consistent sense of place (detail slides in from the right, back slides it out).
- **Optimistic updates** — see Optimistic UI.
- **Progressive rendering** — show content as it arrives, top first, instead of all at once at the end.

## Interaction feel and precision

- **Touch tolerance** — hit areas larger than the visible control, and a little slop before a tap becomes a drag.
- **Hysteresis** — different thresholds for entering and leaving a state, so it doesn't flicker at the edge (a sticky header that shows at 64 px down but hides only at 32 px).
- **Input buffering** — accept an input made slightly early (during a transition) and run it when ready, instead of dropping it.
- **Gesture disambiguation** — decide quickly and predictably whether a touch is a tap, a scroll or a drag; lock the axis once chosen.
- **Pointer capture** — once a drag starts on an element, it keeps the pointer even when the pointer leaves it (`setPointerCapture`).
- **Pointer cancellation** — an action fires on release, not press, and sliding off before release cancels it (WCAG 2.5.2).
- **Inertial scrolling** — scrolling keeps momentum after the finger lifts; never replace it with a custom scroll.
- **Scroll snapping** — scrollers settle on items (`scroll-snap-type`); sideways galleries snap, pages don't.
- **Rubber-banding** — stretching past the end of a scroller and springing back, so the end feels physical.

## State and continuity

- **Scroll anchoring** — content that loads above the reader doesn't push what they're reading away (`overflow-anchor`).
- **Scroll position restoration** — Back returns to the exact scroll position.
- **State persistence** — filters, drafts, tabs and form input survive reload and navigation.
- **State restoration** — after a crash, sign-out or app switch, the reader returns to where they were.
- **Focus management** — focus moves on purpose: into a dialog when it opens, back to the trigger when it closes, to the new heading on route change.
- **Task resumption latency** — how long it takes to pick a task back up after an interruption. Cut it with visible progress, saved state and clear "where was I".

## Architecture and reliability

- **Progressive enhancement** — start with HTML that works, add CSS, then script. The reverse direction of graceful degradation; both should hold.
- **Local-first** — data lives on the device and syncs; the app works without the network.
- **Offline-first** — designed for no connection as the normal case; queue actions and sync later.
- **Idempotency** — doing the same request twice has the same effect as once. Required for payments, webhooks and any retry; use an idempotency key.
- **Race conditions** — two operations finish in an order nobody planned (a slow search response overwriting a newer one). Cancel or ignore stale responses.
- **Eventual consistency** — copies agree after a delay. Show the reader which state they're looking at.
- **Finite state machines** — every screen or component state named, with the allowed moves between them. Makes liveness and deadlock freedom checkable.

## Human-computer interaction and cognition

- **Natural mapping** — controls laid out like what they control (stove knobs in the burners' shape).
- **Affordances / signifiers** — an affordance is what an object allows; a signifier is the visible cue that says so. Make the cue visible.
- **Gulf of execution** — the gap between what the reader wants and knowing how to do it. Close with visible, well-named controls.
- **Gulf of evaluation** — the gap between acting and knowing whether it worked. Close with immediate, clear feedback.
- **Mode errors** — the same input does different things in different modes, and the reader is in the wrong one. Avoid modes; show the current one loudly.
- **Cognitive offloading** — let the interface remember for the reader (recent items, saved filters, visible state).
- **Cognitive load** — the mental effort a screen demands. Cut choices, steps and things to remember.
- **Cognitive stickiness** — once readers learn a pattern they resist a new one. Change familiar patterns only for a large gain.
- **Premature commitment** — forcing a choice before the reader has what they need to make it (picking a plan before seeing features). Let them defer.
- **Mental models** — what readers believe about how a thing works. Design to it, or teach the new one plainly.
- **Recognition over recall** — show options rather than making readers remember them.
- **Sensible defaults** — the default is the most common right answer.
- **Error prevention** — constraints and good defaults before error messages.
- **Forgiving formats** — accept "(555) 123-4567", "555.123.4567" and "5551234567" alike.
- **Mixed-initiative interaction** — the person and the system (or an AI) both take turns leading; either can step in.
- **Adjustable autonomy** — the reader chooses how much an AI does alone: suggest, act with approval, or act.
- **Trust calibration** — the interface shows how sure the AI is and what it based an answer on, so people trust it exactly as much as it deserves.

## UX principles and laws

- **Visual hierarchy** — the order the eye reads a screen, set by size, weight, colour and space.
- **Gestalt principles** — proximity, similarity, continuity, closure, common region: how the eye groups things.
- **Fitts's law** — time to hit a target grows with distance and shrinks with size. Big, close targets for frequent actions.
- **Steering law** — moving through a narrow path (a cascading menu) is slow and error-prone. Widen tunnels; add hover intent.
- **Hick's law** — more choices, slower decisions. Cut or group options.
- **Jakob's law** — readers expect your site to work like the others they use.
- **Miller's law** — working memory holds a handful of items; chunk long lists.
- **Tesler's law** — some complexity can't be removed, only moved. Move it to the system, not the reader.
- **Doherty threshold** — responses under about 400 ms keep people in flow.
- **Peak-end rule** — people judge an experience by its best or worst moment and its end. Polish both.
- **Aesthetic-usability effect** — good-looking interfaces are perceived as easier to use (and forgive small faults).
- **Von Restorff effect** — the one thing that differs is remembered. Use it for the primary action only.
- **Goal gradient effect** — effort rises as the goal nears. Show progress, start it above zero when honest.
- **Zeigarnik effect** — unfinished tasks stay on the mind. Show what is left.
- **Salience effect** — people focus on what stands out, not what matters most. Make them the same thing.
- **Attentional capture** — motion, colour and sudden change grab attention whether you want them to or not. Spend it on purpose.
- **Change blindness** — people miss changes that happen during a blink, a cut or a page swap. Animate or highlight what changed.
- **Inattentional blindness** — people miss things they're not looking for, even obvious ones. Put messages where the eye already is.

## Navigation and structure

- **Information architecture** — how content is grouped, named and linked.
- **Information foraging** — readers hunt for information like animals for food: they follow scent and leave when the patch runs dry.
- **Faceted navigation** — filter by several independent attributes at once (size, colour, price).
- **Semantic distance** — how far apart two labels or places are in meaning. Siblings in a menu should be close; a label far from its content loses scent.
- **Wayfinding** — the reader always knows where they are, where they can go, and how to get back.
- **Tab bar / sidebar / top nav** — tab bar for 3–5 top places on phones, sidebar for many sections, top nav for few.
- **Breadcrumbs** — the path from home to here, each step a link.
- **Master–detail** — a list and the selected item's detail, side by side on wide screens, stacked on narrow.
- **Deep linking** — every meaningful state (filter, tab, open item) has a URL.
- **Back behaviour** — Back undoes navigation, not form steps or scroll; never traps or skips.
- **Search / filters / facets** — search for known items, filters to narrow, facets for many attributes.
- **Onboarding (FTUE)** — the first-time experience: get the reader to the first real result fast; teach in context, not in a tour.
- **Contextual help** — help next to the thing it explains, at the moment it's needed.
- **Keyboard shortcuts** — for frequent actions, discoverable (shown in menus and tooltips), never the only way.

## Copy

- **Microcopy** — the small words on buttons, labels, hints and errors. They carry the interface.
- **Voice and tone** — voice is constant; tone shifts with the moment (calm in errors, brief in success).
- **Action-led button labels** — say what happens: "Save draft", not "OK" or "Submit".
- **Error messages** — what went wrong, why if useful, and how to fix it. No blame, no codes alone.
- **Label vs placeholder** — every field has a visible label; placeholder text is never the label.
- **Helper text** — format or constraint shown before the error, under the field.
- **Sentence case** — capitalise only the first word and names, in UI text.
- **Front-loading** — put the words that matter first in headings, links and list items.

## Responsive

- **Mobile-first** — design the smallest screen first, add for larger ones.
- **Breakpoints** — widths where the layout changes on purpose. Design 390, 768 and 1440 as their own layouts.
- **Container queries** — components adapt to their container's width, not the window's.
- **Fluid type and spacing** — sizes that scale between two bounds with `clamp()`.
- **Touch vs pointer input** — `@media (hover: hover) and (pointer: fine)` for hover effects; touch gets larger targets and no hover-only content.
- **Thumb zone** — on phones, the easy-to-reach lower middle. Primary actions there.
- **Safe areas / notch** — `env(safe-area-inset-*)` keeps content clear of the notch and home bar.
- **Adaptive navigation** — the nav changes form by width (tab bar, rail, sidebar), not just size.
- **Responsive tables** — scroll sideways in a contained box, stack rows as cards, or hide low-priority columns.

## Accessibility

- **Semantic HTML** — the right element for the job (`button`, `nav`, `h2`) before any ARIA.
- **ARIA roles / labels** — fill gaps HTML can't; wrong ARIA is worse than none.
- **Keyboard navigation / tab order** — everything reachable and usable by keyboard, in reading order.
- **Focus trap** — inside a modal, Tab cycles within it until it closes. Outside modals, never trap.
- **Screen reader announcements** — live regions (`aria-live`) for changes that happen without a page load.
- **Skip links** — a first link that jumps past the nav to the main content.
- **Alt text** — what the image shows that matters here; empty `alt=""` for decoration.
- **Dynamic type / text scaling** — layouts hold at 200% text and 400% zoom.
- **High contrast mode** — `forced-colors` keeps borders, focus and icons visible.
- **Colour never the only signal** — pair colour with text, an icon or a pattern.
- **RTL / localization** — logical properties (`margin-inline-start`) so layouts mirror for right-to-left languages.
- **Text expansion** — translations run 30–40% longer; leave room.
- **Situationally induced impairments** — anyone can be temporarily impaired: bright sun, one hand, a moving bus, a noisy room. Design for the person on the bus too.

## Polish and quality

- **Pixel snapping** — edges and hairlines land on whole device pixels, so they stay sharp.
- **Layout shift (CLS)** — things moving after they appear. Reserve space for images, ads and late content; target under 0.05.
- **Image aspect ratios / placeholders** — set `aspect-ratio` or width and height, with a colour or blur placeholder.
- **Perceived performance** — how fast it feels: instant feedback, skeletons, the first meaningful content early.
- **Dark mode parity** — every screen, state and asset designed in dark mode too, not inverted.
- **Favicon / OG image** — the tab icon and the share card; both designed, both checked.
- **Squint test** — blur your eyes (or the screenshot): the hierarchy should still read.
- **Reference matching** — compare side by side with the reference or comp at the same size, not from memory.
- **Heuristic evaluation** — review against a known list (Nielsen's ten heuristics) and name which one each fault breaks.
- **Design QA** — checking the build against the design at every width and state before it ships.
- **Visual regression testing** — screenshot diffs between builds to catch changes nobody meant.
- **Usability testing** — watching real people try real tasks. The only proof a design works.

// Layout shift on a slow phone connection with the cache off, then again after clicks and typing.
//   node layout-shift.mjs <url|build-dir> [paths...] [--budget=0.05] [--actions=12] [--fast]
// 1. Load, at 390 (touch) and 1440: slow 4G (150 ms, 1.6 Mbps down) and a 4x slower CPU, cache off, then
//    scroll to the end and back so lazy content arrives. Fails when the largest burst of shifts (CLS,
//    the session-window sum the browser reports) is over the budget, 0.05 by default (the Budget gate).
// 2. Interact: click up to N buttons, disclosures and tabs, and type into fields. A shift that comes
//    more than 500 ms after the reader's input is unexpected and fails. A shift right after the input
//    is listed as "check:": fine when the thing clicked opens in place, not when it shoves other
//    content. Links that leave the page are never clicked.
// Each line names the elements that moved and by how much. Fixes: reserve the space, set width and
// height on images and video, tabular-nums on figures that change, skeletons the size of what they
// stand in for (references/craft-pass.md).
// Throttling needs Chromium (CDP). BROWSER=webkit|firefox runs the same checks unthrottled and says so.
import { playwright, engineName, target, finish } from './lib.mjs'

const { base, pages, close, opts } = await target('usage: node layout-shift.mjs <url|build-dir> [paths...] [--budget=0.05] [--actions=12] [--fast]')
const pw = await playwright(), name = engineName(), b = await pw[name].launch(), fails = [], checks = []
const BUDGET = +(opts.budget || 0.05), ACTIONS = +(opts.actions || 12), slow = name === 'chromium' && !opts.fast
let counted = 0

// Collect every shift with what moved. Runs before any page script.
const observe = () => {
  window.__shifts = []
  // Safari has no scroll anchoring, so a late banner shifts the page for its readers wherever they are.
  // Turn anchoring off here so Chromium reports what they see.
  addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '*{overflow-anchor:none!important}'; document.head.append(s) })
  const sel = (e) => !e || e.nodeType !== 1 ? 'text' : e.id ? `#${e.id}` : e.tagName.toLowerCase() + [...e.classList].slice(0, 2).map((c) => '.' + c).join('')
  new PerformanceObserver((l) => { for (const s of l.getEntries()) window.__shifts.push({ v: s.value, t: s.startTime, input: s.hadRecentInput,
    src: (s.sources || []).slice(0, 3).map((x) => `${sel(x.node)} moved ${Math.round(x.currentRect.y - x.previousRect.y)} px down, ${Math.round(x.currentRect.x - x.previousRect.x)} px right`) }) })
    .observe({ type: 'layout-shift', buffered: true })
}
// CLS as browsers define it: the largest session window (shifts under 1 s apart, 5 s at most).
const cls = (s) => { let best = 0, cur = 0, start = 0, last = -Infinity, worst = []
  let win = []
  for (const x of s.filter((x) => !x.input)) { if (x.t - last > 1000 || x.t - start > 5000) { cur = 0; start = x.t; win = [] } cur += x.v; win.push(x); last = x.t; if (cur > best) { best = cur; worst = [...win] } }
  return { best, worst } }

for (const [w, h] of [[390, 844], [1440, 900]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, ...(name === 'firefox' ? {} : { isMobile: w < 600, hasTouch: w < 600 }) })
  await c.addInitScript(observe)
  for (const u of pages) {
    const p = await c.newPage()
    if (slow) {
      const cdp = await c.newCDPSession(p)
      await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 })
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    }
    try { await p.goto(base + u, { waitUntil: 'load', timeout: 90000 }) } catch { fails.push(`${w} ${u}: did not load`); await p.close(); continue }
    counted++
    await p.waitForTimeout(1500) // a reader starts at the top
    const H = await p.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < H; y += h * 0.8) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(150) }
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1200)
    const load = cls(await p.evaluate(() => window.__shifts))
    if (load.best > BUDGET) fails.push(`${w} ${u}: layout shift ${load.best.toFixed(3)} on load, over ${BUDGET}: ${[...new Set(load.worst.flatMap((x) => x.src))].slice(0, 3).join('; ')}`)

    // Interact. Mark the controls once, then act on each by its mark.
    const n = await p.evaluate((max) => { let i = 0
      for (const e of document.querySelectorAll('button, summary, [role=tab], [aria-expanded], [role=button], input:not([type=hidden]):not([type=submit]):not([type=checkbox]):not([type=radio]), textarea, a[href^="#"]')) {
        if (i >= max) break; const r = e.getBoundingClientRect(); if (r.width < 2 || !e.checkVisibility({ visibilityProperty: true }) || e.closest('form[action]') && e.matches('button:not([type=button])')) continue
        e.dataset.ls = i++ } return i }, ACTIONS)
    for (let i = 0; i < n; i++) {
      const loc = p.locator(`[data-ls="${i}"]`)
      const what = await loc.evaluate((e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''} "${(e.innerText || e.placeholder || e.getAttribute('aria-label') || '').trim().slice(0, 24)}"`).catch(() => null)
      if (!what) continue
      const before = await p.evaluate(() => window.__shifts.length), at = await p.evaluate(() => performance.now())
      try {
        if (await loc.evaluate((e) => e.matches('input, textarea'))) { await loc.click({ timeout: 1500 }); await p.keyboard.type('test 42', { delay: 30 }) }
        else await loc.click({ timeout: 1500 })
      } catch { continue }
      await p.waitForTimeout(1000)
      if (p.url().split('#')[0] !== (base + u).split('#')[0]) { await p.goto(base + u, { waitUntil: 'load' }); continue }
      const after = (await p.evaluate(() => window.__shifts)).slice(before).filter((x) => x.t >= at)
      const late = after.filter((x) => !x.input && x.v > 0.001), near = after.filter((x) => x.input && x.v > 0.001)
      if (late.length) fails.push(`${w} ${u}: shift ${late.reduce((a, x) => a + x.v, 0).toFixed(3)} with no input, after ${what}: ${[...new Set(late.flatMap((x) => x.src))].slice(0, 3).join('; ')}`)
      if (near.length) checks.push(`check: ${w} ${u}: shift ${near.reduce((a, x) => a + x.v, 0).toFixed(3)} right after ${what}: ${[...new Set(near.flatMap((x) => x.src))].slice(0, 3).join('; ')}`)
      await p.keyboard.press('Escape').catch(() => {})
    }
    await p.close()
  }
  await c.close()
}
await b.close(); close()
for (const l of checks) console.log(l)
if (!slow) console.log(name === 'chromium' ? 'note: --fast, no throttling.' : `note: ${name} cannot throttle; ran at full speed. Use chromium for the slow-connection check.`)
if (!counted) fails.push('no page loaded: nothing was measured')
finish(fails, `${name}: no layout shift over ${BUDGET} on ${pages.length} pages at 390 and 1440${slow ? ' on slow 4G' : ''}, none after input.`)

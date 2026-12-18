// The small layout faults a person catches at 400% zoom and a build never does.
//   node align.mjs <url|build-dir> [paths...] [--widths=390,768,1440] [--tol=1] [--shots=out-dir]
//   node align.mjs --self-test
// Checks, at each width, after scrolling the page once so lazy content is in:
//   centre   an icon or one-line label sits off the centre of its button, pill, chip or tag. Box maths,
//            so a prompt to look at 3x, not a verdict: data-optical on the control or its icon marks a
//            deliberate optical nudge and skips this check.
//   double   two borders touch, or run 1 to 3 px apart, where two boxes meet: one shared line was meant
//   clip     text cut off by overflow: hidden with no ellipsis (sideways scrollers are left alone)
//   overlap  two pieces of text, or text and an image, cover each other
//   target   a control under 24 px on a phone, or one whose 24 px press area another control's covers
//            (WCAG 2.2 target size; inline links in prose exempt)
//   pair     two pictures side by side (devices in one scene) that share neither top, centre nor bottom
//   menu     on a phone: a nav row or tab list that wraps to a second row, or a sideways row of text items
//            whose edge falls between items, so nothing shows there is more (cut the last item mid-word)
//   drag     a sideways scroller that also scrolls up and down (overflow-x: auto turns overflow-y to auto;
//            anything poking out gives it vertical drag on touch). Fix: overflow: auto hidden, never touch-action: pan-x
//   edge     text within 2 px of the border or fill edge of the box it sits in
// Each kind comes from a fault the owner found by hand at 400% zoom.
// --shots writes a full-page PNG per page and width with every finding outlined in red, so a
// reviewer can look instead of trusting the list. Exit 1 on any finding.
// ponytail: centre checks a control's own drawn box. A label off centre inside a drawn parent (a pill
// wrapping a whole menu) is missed; add a walk up to the nearest drawn ancestor if that bites.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { playwright, engineName, target, finish } from './lib.mjs'

// Runs in the page. Returns [{kind, sel, msg}] and marks each element with data-qa-flag.
function audit({ tol, phone }) {
  const out = [], seen = new Set()
  // Seen by a sighted reader: not hidden by an ancestor, and not the 1 px screen-reader-only pattern.
  const vis = (el) => {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el)
    if (r.width <= 1 || r.height <= 1) return false
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const c = getComputedStyle(e), q = e.getBoundingClientRect()
      if (c.clip.startsWith('rect(0') || c.clipPath.startsWith('inset(50%') || (c.overflow !== 'visible' && (q.width <= 1 || q.height <= 1))) return false
    }
    if (r.right <= 0 || r.left >= innerWidth || r.bottom + scrollY <= 0) return false // drawers and skip links parked off screen
    return el.checkVisibility ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : cs.visibility !== 'hidden' && +cs.opacity > 0
  }
  const sel = (el) => {
    const part = (e) => e.id ? `#${e.id}` : e.tagName.toLowerCase() + [...e.classList].slice(0, 2).map((c) => '.' + c).join('')
    const bits = []
    for (let e = el; e && e !== document.body && bits.length < 3; e = e.parentElement) { bits.unshift(part(e)); if (e.id) break }
    return bits.join(' > ')
  }
  const flag = (kind, el, msg) => {
    const s = sel(el), key = kind + s + msg
    if (seen.has(key)) return
    seen.add(key); el.setAttribute('data-qa-flag', kind); out.push({ kind, sel: s, msg })
  }
  const px = (v) => parseFloat(v) || 0
  const textRect = (el) => { // union of the element's text and child boxes, the ink a reader sees
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity, lines = 0
    const add = (q) => { if (!q.width && !q.height) return; l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom) }
    for (const n of el.childNodes) {
      if (n.nodeType === 3 && n.textContent.trim()) { const g = document.createRange(); g.selectNodeContents(n); const rs = g.getClientRects(); lines += rs.length; for (const q of rs) add(q) }
      else if (n.nodeType === 1 && vis(n) && !['absolute', 'fixed'].includes(getComputedStyle(n).position)) { lines++; add(n.getBoundingClientRect()) }
    }
    return l === Infinity ? null : { l, t, r, b, lines }
  }

  // centre
  const controls = document.querySelectorAll('button, [role=button], [role=tab], a[class], summary, [class*=btn], [class*=pill], [class*=chip], [class*=badge], [class*=tag]')
  for (const el of controls) {
    if (!vis(el) || el.closest('p, li > p') || el.closest('[data-optical]') || el.querySelector('[data-optical]')) continue
    const cs = getComputedStyle(el), box = el.getBoundingClientRect(), ink = textRect(el)
    if (!ink || box.height > 120) continue // a card, not a control
    // Off-centre only shows when the box is drawn: a border, a fill or a shadow.
    const drawn = ['Top', 'Right', 'Bottom', 'Left'].some((d) => px(cs[`border${d}Width`]) > 0 && cs[`border${d}Style`] !== 'none') || !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none'
    if (!drawn) continue
    // Measure against the box inside the border: uneven padding that pushes a label off centre is the fault.
    const contentL = box.left + px(cs.borderLeftWidth), contentR = box.right - px(cs.borderRightWidth)
    const contentT = box.top + px(cs.borderTopWidth), contentB = box.bottom - px(cs.borderBottomWidth)
    const flex = cs.display.includes('flex') || cs.display.includes('grid')
    const meantCentreX = (flex && ['center', 'space-around', 'space-evenly'].includes(cs.justifyContent)) || (!flex && cs.textAlign === 'center') || cs.placeItems?.startsWith('center') || (Math.abs(px(cs.paddingLeft) - px(cs.paddingRight)) < 0.5 && (cs.display.startsWith('inline') || box.width < 240) && el.tagName !== 'SUMMARY')
    const dx = (ink.l + ink.r) / 2 - (contentL + contentR) / 2, dy = (ink.t + ink.b) / 2 - (contentT + contentB) / 2
    if (meantCentreX && ink.r - ink.l < contentR - contentL - 4 && Math.abs(dx) > tol) flag('centre', el, `content ${Math.abs(dx).toFixed(1)} px ${dx > 0 ? 'right' : 'left'} of centre by box; judge at 3x`)
    const meantCentreY = el.tagName === 'BUTTON' || (flex && ['center', 'baseline'].includes(cs.alignItems)) || cs.placeItems?.startsWith('center') || (Math.abs(px(cs.paddingTop) - px(cs.paddingBottom)) < 0.5 && box.height < 64)
    if (meantCentreY && ink.b - ink.t < contentB - contentT - 4 && Math.abs(dy) > tol + 0.5) flag('centre', el, `content ${Math.abs(dy).toFixed(1)} px ${dy > 0 ? 'below' : 'above'} centre by box; judge at 3x`)
  }

  // double: border bands of different elements that abut along the same line
  const bands = []
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('table') || !vis(el)) continue
    const cs = getComputedStyle(el); if (cs.position === 'fixed') continue
    const r = el.getBoundingClientRect(), sy = scrollY
    for (const [side, w, st] of [['top', cs.borderTopWidth, cs.borderTopStyle], ['bottom', cs.borderBottomWidth, cs.borderBottomStyle], ['left', cs.borderLeftWidth, cs.borderLeftStyle], ['right', cs.borderRightWidth, cs.borderRightStyle]]) {
      const bw = px(w); if (bw < 0.5 || st === 'none' || st === 'hidden') continue
      if (side === 'top') bands.push({ el, h: true, a: r.top + sy, z: r.top + sy + bw, s: r.left, e: r.right })
      if (side === 'bottom') bands.push({ el, h: true, a: r.bottom + sy - bw, z: r.bottom + sy, s: r.left, e: r.right })
      if (side === 'left') bands.push({ el, h: false, a: r.left, z: r.left + bw, s: r.top + sy, e: r.bottom + sy })
      if (side === 'right') bands.push({ el, h: false, a: r.right - bw, z: r.right, s: r.top + sy, e: r.bottom + sy })
    }
    if (bands.length > 4000) break
  }
  for (let i = 0; i < bands.length; i++) for (let j = i + 1; j < bands.length; j++) {
    const p = bands[i], q = bands[j]
    if (p.h !== q.h || p.el === q.el) continue
    // Touching, or so close that at 400% zoom the two rules read as one double line.
    const gap = Math.max(q.a - p.z, p.a - q.z)
    if (gap < -0.5 || gap > 3 || Math.min(p.e, q.e) - Math.max(p.s, q.s) < 16) continue
    flag('double', p.el, gap <= 0.5
      ? `${p.h ? 'horizontal' : 'vertical'} border sits against ${sel(q.el)}'s, drawing a ${(p.z - p.a + q.z - q.a).toFixed(0)} px line`
      : `${p.h ? 'horizontal' : 'vertical'} border runs ${gap.toFixed(0)} px from ${sel(q.el)}'s, a double rule where one was meant`)
  }

  // clip
  for (const el of document.body.querySelectorAll('*')) {
    if (!vis(el) || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue
    const cs = getComputedStyle(el)
    if (['auto', 'scroll'].includes(cs.overflowX) || el.closest('[style*="overflow"], [class*=scroll], [class*=marquee], [class*=ticker]')) continue
    if ((cs.overflowX === 'hidden' || cs.overflowX === 'clip') && cs.textOverflow !== 'ellipsis' && el.scrollWidth > el.clientWidth + 1) flag('clip', el, `text cut off by ${el.scrollWidth - el.clientWidth} px`)
    if ((cs.overflowY === 'hidden' || cs.overflowY === 'clip') && !cs.webkitLineClamp?.match(/\d/) && el.scrollHeight > el.clientHeight + 2) flag('clip', el, `text cut off by ${el.scrollHeight - el.clientHeight} px at the bottom`)
  }

  // overlap: text boxes, and text against images or video
  const leaves = [...document.body.querySelectorAll('*')].filter((el) => vis(el) && !['fixed', 'sticky'].includes(getComputedStyle(el).position) && (['IMG', 'VIDEO', 'svg'].includes(el.tagName) ? el.getBoundingClientRect().width > 40 : [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))).slice(0, 1500)
  // Inline text that wraps gets one box per line; its overall box would cover the line beside it.
  const boxes = leaves.flatMap((el) => [...el.getClientRects()].map((r) => ({ el, r, text: !['IMG', 'VIDEO', 'svg'].includes(el.tagName) })))
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j]
    if (!a.text && !b.text) continue
    if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue
    // Stacked on purpose: a badge, caption or layer placed absolutely inside the frame both share.
    const layered = (x, y) => { for (let e = x.el; e && !e.contains(y.el); e = e.parentElement) if (['absolute', 'fixed'].includes(getComputedStyle(e).position)) return true; return false }
    if (layered(a, b) || layered(b, a)) continue
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top)
    // Tight leading lets line boxes overlap a few px without the letters touching.
    if (w > 2 && h > Math.max(4, 0.25 * Math.min(a.r.height, b.r.height))) flag('overlap', a.el, `covers ${sel(b.el)} by ${w.toFixed(0)}x${h.toFixed(0)} px`)
  }

  // target
  const CONTROLS = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab]', tappable = []
  if (phone) for (const el of document.querySelectorAll(CONTROLS)) {
    // pointer-events: none takes no press, so it is no target: a cover turned edge-on on a 3D carousel.
    if (!vis(el) || getComputedStyle(el).pointerEvents === 'none') continue
    const p = el.parentElement, inline = el.tagName === 'A' && p && [...p.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    const r = el.getBoundingClientRect()
    if (!inline && (r.width < 24 || r.height < 24)) flag('target', el, `tap target ${r.width.toFixed(0)}x${r.height.toFixed(0)} px, under 24`)
    else if (!inline) tappable.push(el)
  }
  // A big enough box can still lose its edge to a neighbour's press area (an ::after stretched to 44 px):
  // probe 11.5 px out from the centre each way; a hit on another control means the two targets overlap.
  for (const el of tappable) {
    scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight / 2) // the window only: a sideways row keeps its scroll for the menu check
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2
    if (cx < 12 || cx > innerWidth - 12) continue // parked inside a sideways row, off screen
    for (const [dx, dy, side] of [[0, -11.5, 'top'], [0, 11.5, 'bottom'], [-11.5, 0, 'left'], [11.5, 0, 'right']]) {
      const h = document.elementFromPoint(cx + dx, cy + dy), o = h && h.closest(CONTROLS)
      if (o && o !== el && !o.contains(el) && !el.contains(o)) { flag('target', el, `press area covered at the ${side} by ${sel(o)}; the two targets overlap`); break }
    }
  }
  if (tappable.length) scrollTo(0, 0)

  // pair: pictures in one scene line up by top, centre or bottom. A gallery (more than three pictures
  // under the shared parent) is left alone: masonry columns stagger on purpose.
  // A canvas is usually an effect layer, and art inside a button is the button's chrome: both stay out.
  const media = [...document.body.querySelectorAll('img, video, svg')].filter((el) => { const r = el.getBoundingClientRect(); return Math.max(r.width, r.height) > 80 && Math.min(r.width, r.height) > 40 && vis(el) && !el.parentElement.closest('svg, button, [role=button], [class*=btn], [class*=button]') }).slice(0, 300)
  for (let i = 0; i < media.length; i++) for (let j = i + 1; j < media.length; j++) {
    const a = media[i].getBoundingClientRect(), b = media[j].getBoundingClientRect()
    const [l, r] = a.left <= b.left ? [a, b] : [b, a]
    if (r.left < l.right - 2 || r.left - l.right > 160 || Math.min(a.bottom, b.bottom) <= Math.max(a.top, b.top)) continue
    let shared = media[i].parentElement
    while (shared && !shared.contains(media[j])) shared = shared.parentElement
    if (!shared || shared === document.body || media.filter((m) => shared.contains(m)).length > 3) continue
    const dt = Math.abs(a.top - b.top), db = Math.abs(a.bottom - b.bottom), dc = Math.abs((a.top + a.bottom - b.top - b.bottom) / 2)
    if (Math.min(dt, db, dc) > 2) flag('pair', media[i], `sits beside ${sel(media[j])} with tops ${dt.toFixed(0)}, centres ${dc.toFixed(0)} and bottoms ${db.toFixed(0)} px apart; share a baseline or centre`)
  }

  const scrollsX = (el) => ['auto', 'scroll'].includes(getComputedStyle(el).overflowX) && el.scrollWidth > el.clientWidth + 1
  const scrollers = [...document.body.querySelectorAll('*')].filter((el) => scrollsX(el) && vis(el))

  // drag
  for (const el of scrollers) {
    const cs = getComputedStyle(el)
    // A few px poking out is the fault; a code block or table that scrolls both ways on purpose overflows by far more.
    // ponytail: 40 px cut-off, a real gesture test (CDP synthesizeScrollGesture) if it misjudges
    const dy = el.scrollHeight - el.clientHeight
    if (!['hidden', 'clip'].includes(cs.overflowY) && dy > 1 && dy <= 40 && !el.matches('pre, textarea')) flag('drag', el, `scrolls sideways and also ${dy} px up and down; set overflow: auto hidden, not touch-action: pan-x`)
  }

  // menu
  if (phone) {
    for (const el of document.querySelectorAll('nav ul, nav ol, nav, [role=tablist], [role=menubar]')) {
      const cs = getComputedStyle(el)
      if (!vis(el) || el.closest('footer') || !cs.display.includes('flex') || cs.flexDirection.startsWith('column') || cs.flexWrap === 'nowrap') continue
      const items = [...el.children].filter(vis).map((c) => c.getBoundingClientRect())
      if (items.length < 3) continue
      const rows = []
      for (const q of items) if (!rows.some((t) => Math.abs(t - q.top) < q.height / 2)) rows.push(q.top)
      if (rows.length > 1 && rows.length < items.length) flag('menu', el, `${items.length} items wrap onto ${rows.length} rows; keep one row, let it scroll and cut the last item mid-word`)
    }
    for (const el of scrollers) {
      let kids = [...el.children].filter(vis)
      if (kids.length === 1 && kids[0].scrollWidth > el.clientWidth) kids = [...kids[0].children].filter(vis)
      // Menus, tabs and filter rows only: a gallery that snaps one picture per swipe ends between pictures by design.
      // Text slides (one per scroller width) and code are not menus either.
      if (kids.length < 2 || el.scrollLeft > 0 || el.closest('pre, code') || el.querySelector('img, video, picture, canvas') || kids.some((k) => k.getBoundingClientRect().width > 0.8 * el.clientWidth)) continue
      const edge = el.getBoundingClientRect().left + el.clientLeft + el.clientWidth
      if (!kids.some((k) => { const q = k.getBoundingClientRect(); return q.left < edge - 8 && q.right > edge + 8 })) flag('menu', el, 'its edge falls between items, so nothing shows there is more; cut the last visible item mid-word')
    }
  }

  // edge: text against the border or fill edge of the nearest box that draws one
  const bgOf = (e) => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c } return 'rgb(255, 255, 255)' }
  for (const el of document.body.querySelectorAll('*')) {
    const texts = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim())
    if (!texts.length || !vis(el) || scrollers.some((s) => s.contains(el))) continue
    let box = getComputedStyle(el).display === 'inline' ? el.parentElement : el, sides = null // an inline element's own border is an underline
    for (; box && box !== document.body; box = box.parentElement) {
      const c = getComputedStyle(box)
      if (c.display === 'inline') continue // an underline or inline code fill hugs its text by design
      const bd = ['Top', 'Right', 'Bottom', 'Left'].filter((d) => px(c[`border${d}Width`]) > 0 && !['none', 'hidden'].includes(c[`border${d}Style`]))
      const fill = !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) && c.backgroundColor !== bgOf(box.parentElement)
      if (bd.length || fill) { sides = fill ? ['Top', 'Right', 'Bottom', 'Left'] : bd; break }
    }
    if (!sides || box.getBoundingClientRect().width >= innerWidth - 1) continue // a full-bleed band's sides are the window's
    const c = getComputedStyle(box), q = box.getBoundingClientRect()
    const inner = { Top: q.top + px(c.borderTopWidth), Right: q.right - px(c.borderRightWidth), Bottom: q.bottom - px(c.borderBottomWidth), Left: q.left + px(c.borderLeftWidth) }
    for (const n of texts) {
      const g = document.createRange(); g.selectNodeContents(n)
      for (const t of g.getClientRects()) {
        const d = { Top: t.top - inner.Top, Right: inner.Right - t.right, Bottom: inner.Bottom - t.bottom, Left: t.left - inner.Left }
        if (Object.values(d).some((v) => v < -1)) continue // text hanging outside the box (a label on a tick) is not butting it
        const hit = sides.find((s) => d[s] < 2)
        if (hit) { flag('edge', el, `text ${d[hit].toFixed(0)} px from the ${hit.toLowerCase()} edge of ${sel(box)}; give it room`); break }
      }
    }
  }
  return out
}

async function run({ base, pages, opts }) {
  const pw = await playwright(), name = engineName(), engine = pw[name]
  const widths = String(opts.widths || '390,768,1440').split(',').map(Number)
  const tol = +(opts.tol ?? 1), shots = opts.shots ? String(opts.shots) : null
  if (shots) fs.mkdirSync(shots, { recursive: true })
  const browser = await engine.launch(), found = new Map()
  for (const w of widths) {
    const phone = w < 600
    const c = await browser.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: shots ? 2 : 1, ...(name === 'firefox' ? {} : { isMobile: phone, hasTouch: phone }) })
    const page = await c.newPage()
    await page.emulateMedia({ reducedMotion: 'reduce' }) // judge where things land, not where they are mid-animation
    for (const p of pages) {
      try { await page.goto(base + p, { waitUntil: 'load', timeout: 30000 }) } catch (e) { found.set(`load ${p}`, { line: `load  ${p}: did not load (${e.message.split('\n')[0]})`, w: [w] }); continue }
      await page.evaluate(async () => { await document.fonts.ready; for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) } scrollTo(0, 0) })
      await page.waitForTimeout(400)
      for (const f of await page.evaluate(audit, { tol, phone })) {
        const k = `${f.kind}|${p}|${f.sel}|${f.msg}`
        if (found.has(k)) found.get(k).w.push(w); else found.set(k, { line: `${f.kind.padEnd(7)} ${p}  ${f.sel}: ${f.msg}`, w: [w] })
      }
      if (shots) {
        await page.addStyleTag({ content: '[data-qa-flag]{outline:2px solid #f00 !important;outline-offset:1px}' })
        await page.screenshot({ path: path.join(shots, `${p === '/' ? 'index' : p.replace(/^\/|\/$/g, '').replace(/\//g, '-')}-${w}.png`), fullPage: true })
      }
    }
    await c.close()
  }
  await browser.close()
  return [...found.values()].map((f) => `${f.line}  [${f.w.join(', ')}]`)
}

// Every kind fires on fixtures/defects (one fault each, by id); fixtures/clean, the same constructs done
// right, stays clean at all three widths. check.mjs runs this with the other scripts' checks.
export const DEFECTS = [['centre', '#off'], ['centre', '#icon-off'], ['double', '#c1'], ['double', '#gap1'], ['clip', '#clip'], ['overlap', '#a'], ['target', '#tiny'], ['target', '#ovlink'], ['pair', '#phone'], ['menu', '#wrapnav'], ['menu', '#nocue'], ['drag', '#dragrow'], ['edge', '#butt']]
if (process.argv.includes('--self-test')) {
  const assert = (await import('node:assert')).strict, fx = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures')
  const lint = async (dir, widths) => { process.argv = [process.argv[0], process.argv[1], dir]; const t = await target(''); try { return (await run({ ...t, opts: { widths } })).join('\n') } finally { t.close() } }
  const bad = await lint(path.join(fx, 'defects'), '390')
  for (const [kind, id] of DEFECTS) assert.match(bad, new RegExp(`^${kind}\\b.*${id}\\b`, 'm'), `missed ${kind} on ${id}:\n${bad}`)
  const good = await lint(path.join(fx, 'clean'), '390,768,1440')
  assert.equal(good, '', `flagged the clean fixture:\n${good}`)
  console.log(`align.mjs self-test passed: ${DEFECTS.length} faults found, clean fixture clean`); process.exit(0)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t = await target('usage: node align.mjs <url|build-dir> [paths...] [--widths=390,768,1440] [--tol=1] [--shots=dir]')
  const fails = await run(t); t.close()
  finish(fails, `${engineName()}: no off-centre, doubled, clipped, overlapping or undersized elements on ${t.pages.length} pages.`)
}

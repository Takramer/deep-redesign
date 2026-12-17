// Every text and colour pair on a page, judged by APCA first and WCAG 2.2 AA as the floor.
//   node contrast.mjs <url|build-dir> [paths...] [--widths=1440,390] [--fails]     BROWSER=webkit|firefox
//   node contrast.mjs --self-test
// APCA decides: it weighs size, weight and polarity the way people see contrast. WCAG 2.2 AA is the
// legal floor and must also pass. Levels are APCA's Bronze Simple Mode (references/contrast.md):
//   body text Lc 75, other text Lc 60, large text (36 px, or 24 px bold) Lc 45, placeholder Lc 30,
//   icons, focus rings and control borders Lc 30 (a focus ring 5 px or thicker Lc 15).
//   A weight under 400 needs the next level up (body 90, other 75, large 60).
// One line per pair: colours, size and weight, WCAG 2.2 ratio and verdict, APCA Lc and the level it
// meets, and a fix when either fails. Fixes keep polarity (light text stays light), come from the
// project's colour tokens first, and must pass both. A pair where only one method passes is marked
// "APCA and WCAG 2.2 disagree". Text over an image, video or gradient is "check:", never a pass.
// Passes: light and, when the site has one, dark colour scheme; rest, focus, hover and active states of
// up to 30 controls per page (states at the first width only; they rarely change with width). Also WCAG 2.2 1.4.12 (text cut off with text spacing raised) and 1.4.1
// (links in prose told apart by colour alone), plus WCAG 3 draft advisory lines that never fail.
// Exit 1 on any FAIL line, or when it measured no pair at all.
// APCA maths: the published APCA 0.0.98G-4g formula with its constants unchanged (apca-w3 0.1.9,
// github.com/Myndex/apca-w3), written out here rather than installed; see references/contrast.md.
// ponytail: scrims drawn with ::before or ::after are not seen; text over them reads the layer below.
// ponytail: dark mode is found through prefers-color-scheme only; a class toggle (html.dark) is missed.
import { fileURLToPath } from 'node:url'
import { playwright, engineName, target, finish } from './lib.mjs'

// APCA 0.0.98G-4g
const K = { mainTRC: 2.4, sRco: 0.2126729, sGco: 0.7151522, sBco: 0.0721750, normBG: 0.56, normTXT: 0.57, revTXT: 0.62, revBG: 0.65, blkThrs: 0.022, blkClmp: 1.414, scaleBoW: 1.14, scaleWoB: 1.14, loBoWoffset: 0.027, loWoBoffset: 0.027, deltaYmin: 0.0005, loClip: 0.1 }
const apcaY = ([r, g, b]) => K.sRco * (r / 255) ** K.mainTRC + K.sGco * (g / 255) ** K.mainTRC + K.sBco * (b / 255) ** K.mainTRC
export function apca(txt, bg) {
  const clamp = (y) => (y > K.blkThrs ? y : y + (K.blkThrs - y) ** K.blkClmp)
  const t = clamp(apcaY(txt)), b = clamp(apcaY(bg))
  if (Math.abs(b - t) < K.deltaYmin) return 0
  if (b > t) { const s = (b ** K.normBG - t ** K.normTXT) * K.scaleBoW; return s < K.loClip ? 0 : (s - K.loBoWoffset) * 100 }
  const s = (b ** K.revBG - t ** K.revTXT) * K.scaleWoB; return s > -K.loClip ? 0 : (s + K.loWoBoffset) * 100
}
// WCAG 2.x relative luminance and ratio
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]) }
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
export const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
const blend = (c, g) => [0, 1, 2].map((i) => c[i] * c[3] + g[i] * (1 - c[3]))
// OKLab, for "nearest colour" and for stepping a colour lighter or darker
const toLin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
const toSrgb = (v) => Math.round(Math.min(1, Math.max(0, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)) * 255)
const oklab = (c) => { const [r, g, b] = c.slice(0, 3).map(toLin)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s] }
const fromOklab = ([L, A, B]) => { const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.2914855480 * B) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s].map(toSrgb) }
// Hue and chroma count double, so grey text is offered a grey before a blue of similar lightness.
const dist = (a, b) => { const x = oklab(a), y = oklab(b); return Math.abs(x[0] - y[0]) + 2 * Math.hypot(x[1] - y[1], x[2] - y[2]) }

const LEVELS = [90, 75, 60, 45, 30, 15]
const BASE = { body: 75, other: 60, large: 45, placeholder: 30, icon: 30, border: 30, ring: 30, disabled: 0 }
export function needs(p) {
  let lc = BASE[p.role]
  if (p.kind === 'ring' && p.width >= 5) lc = 15
  if (p.kind === 'text' && p.weight < 400 && ['body', 'other', 'large'].includes(p.role)) lc = Math.min(90, lc + 15)
  const big = p.size >= 24 || (p.size >= 18.66 && p.weight >= 700)
  const wc = p.role === 'disabled' ? 0 : p.kind !== 'text' ? 3 : big ? 3 : 4.5
  return { lc, wc }
}
const met = (lc) => LEVELS.find((l) => Math.abs(lc) >= l)

// A fix that meets the APCA level first and still passes WCAG 2.2, without flipping polarity.
export function fixFor(p, need, palette) {
  const pass = (t, b) => Math.abs(apca(t, b)) >= need.lc && ratio(t, b) >= need.wc
  const light = apcaY(p.txt) > apcaY(p.bg), out = []
  const best = []
  for (const t of palette) {
    if ((apcaY(t.c) > apcaY(p.bg)) === light && pass(t.c, p.bg)) best.push({ d: dist(t.c, p.txt), s: `${p.kind === 'text' ? 'text' : p.kind} ${t.name ? t.name + ' ' : ''}${hex(t.c)} (Lc ${apca(t.c, p.bg).toFixed(1)}, ${ratio(t.c, p.bg).toFixed(2)}:1)` })
    if ((apcaY(p.txt) > apcaY(t.c)) === light && pass(p.txt, t.c)) best.push({ d: dist(t.c, p.bg), s: `background ${t.name ? t.name + ' ' : ''}${hex(t.c)} (Lc ${apca(p.txt, t.c).toFixed(1)}, ${ratio(p.txt, t.c).toFixed(2)}:1)` })
  }
  best.sort((a, b) => a.d - b.d)
  // The smallest step in OKLab lightness, away from the background, that passes both. Offered after the
  // token, since the nearest passing token can flatten a hierarchy (dim text made the same as main text).
  let step = null
  const lab = oklab(p.txt)
  for (let i = 1; i <= 100 && !step; i++) {
    const c = fromOklab([Math.min(1, Math.max(0, lab[0] + (light ? 0.01 : -0.01) * i)), lab[1], lab[2]])
    if (pass(c, p.bg)) step = c
  }
  const what = p.kind === 'text' ? 'text' : p.kind, nums = (c) => `Lc ${apca(c, p.bg).toFixed(1)}, ${ratio(c, p.bg).toFixed(2)}:1`
  if (best.length) out.push(best[0].s)
  if (step && !(best.length && best[0].s.includes(hex(step))) && (!best.length || dist(step, p.txt) < best[0].d))
    out.push(`${best.length ? 'or ' : ''}${what} ${hex(step)} (one step, not a token yet; ${nums(step)})`)
  if (p.kind === 'text') {
    const lc = Math.abs(apca(p.txt, p.bg)), r = ratio(p.txt, p.bg)
    if (p.weight < 400 && lc >= need.lc - 15 && r >= need.wc) out.push('or weight 400 or more')
    if (p.role === 'body' && lc >= 60 && r >= 4.5) out.push('or keep it to short text that is not body copy')
    if (p.size < 36 && lc >= 45 && r >= 3) out.push(p.weight >= 700 || p.size >= 24 ? 'or set it 36 px, or 24 px bold' : 'or set it 36 px or larger')
  }
  return out.join(', ')
}

// Runs in the page: every pair visible at this scroll position that is not measured yet.
function collect({ state, only }) {
  const MEDIA = new Set(['IMG', 'VIDEO', 'CANVAS', 'PICTURE', 'IFRAME', 'OBJECT', 'EMBED'])
  const cv = (window.__cx ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true }))
  cv.canvas.width = cv.canvas.height = 1
  const rgba = (s) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255] }
  const blend = (c, g) => [0, 1, 2].map((i) => c[i] * c[3] + g[i] * (1 - c[3]))
  const dark = matchMedia('(prefers-color-scheme: dark)').matches
  const canvasColour = () => { for (const e of [document.documentElement, document.body]) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] >= 1) return c.slice(0, 3) } return dark && /dark/.test(getComputedStyle(document.documentElement).colorScheme) ? [18, 18, 18] : [255, 255, 255] }
  const sel = (el) => {
    const part = (e) => e.id ? `#${e.id}` : e.tagName.toLowerCase() + [...e.classList].filter((c) => !/[:[\]/]/.test(c)).slice(0, 2).map((c) => '.' + c).join('')
    const bits = []
    for (let e = el; e && e !== document.body && bits.length < 3; e = e.parentElement) { bits.unshift(part(e)); if (e.id) break }
    return bits.join(' > ')
  }
  // The colour under (x, y) from el down: every layer composited, or why it cannot be measured.
  const ground = (el, x, y, below = false) => {
    const stack = document.elementsFromPoint(x, y), i = stack.indexOf(el)
    if (i < 0) return { why: 'covered' }
    for (let k = 0; k < i; k++) if (!el.contains(stack[k])) return { why: 'covered' }
    const layers = []
    for (const e of stack.slice(i)) {
      if (below && (e === el || el.contains(e))) continue
      if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue // an unseen layer hides nothing
      if (MEDIA.has(e.tagName)) return { why: 'over an image or video' }
      const cs = getComputedStyle(e)
      if (cs.backgroundImage !== 'none') return { why: 'over a gradient or background image' }
      const c = rgba(cs.backgroundColor)
      if (c[3] > 0) layers.push(c)
      if (c[3] >= 1) break
    }
    let g = canvasColour(); for (const c of layers.reverse()) g = blend(c, g)
    return { bg: g }
  }
  // The colour at a point outside any one element (where a focus ring is drawn): the whole stack.
  const under = (x, y) => {
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return { why: 'ring off screen' }
    const layers = []
    for (const e of document.elementsFromPoint(x, y)) {
      if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      if (MEDIA.has(e.tagName)) return { why: 'over an image or video' }
      const cs = getComputedStyle(e)
      if (cs.backgroundImage !== 'none') return { why: 'over a gradient or background image' }
      const c = rgba(cs.backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= 1) break
    }
    let g = canvasColour(); for (const c of layers.reverse()) g = blend(c, g)
    return { bg: g }
  }
  const opacity = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o }
  const inView = (r) => r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth
  const out = []
  // data-contrast-example marks a deliberate bad example ("a common pale setting" shown beside the fix).
  const push = (el, kind, colour, g, extra) => out.push({ sel: sel(el), state, kind, example: !!el.closest('[data-contrast-example]'), txt: colour, ...(g.why ? { why: g.why } : { bg: g.bg }), ...extra })

  const roleOf = (e, fs, fw) => {
    if (e.closest(':disabled, [aria-disabled="true"]')) return 'disabled'
    if (fs >= 36 || (fs >= 24 && fw >= 700)) return 'large'
    const blk = e.closest('p, li, dd, blockquote, td, figcaption')
    return blk && blk.textContent.trim().length >= 80 ? 'body' : 'other'
  }
  const text = (root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), r = document.createRange(), res = []
    for (let n; (n = w.nextNode());) {
      const e = n.parentElement
      if (!n.textContent.trim() || !e || e.closest('script, style, noscript, template, [aria-hidden="true"]') || e.dataset.cxDone === state) continue
      r.selectNodeContents(n); const q = [...r.getClientRects()].find((q) => q.width > 1 && q.height > 1)
      if (!q || !inView(q) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      res.push([n, e, q])
    }
    return res
  }
  const doText = (root) => {
    for (const [n, e, q] of text(root)) {
      const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), fw = +cs.fontWeight
      let c = rgba(cs.webkitTextFillColor || cs.color)
      if (c[3] === 0 || cs.backgroundClip === 'text') { push(e, 'text', [0, 0, 0], { why: 'gradient or clipped text' }, { size: fs, weight: fw, role: 'other', sample: n.textContent.trim().slice(0, 30) }); e.dataset.cxDone = state; continue }
      c[3] *= opacity(e)
      const g = ground(e, q.left + q.width / 2, q.top + q.height / 2)
      if (g.why === 'covered') continue // under a sticky bar here; the next scroll position reads it
      push(e, 'text', g.bg ? blend(c, g.bg) : c.slice(0, 3), g, { size: fs, weight: fw, role: roleOf(e, fs, fw), sample: n.textContent.trim().replace(/\s+/g, ' ').slice(0, 30) })
      e.dataset.cxDone = state
    }
  }
  const controls = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=link]'
  const doParts = (root) => {
    for (const el of root.querySelectorAll(only ? '[data-cx-now]' : controls)) {
      const r = el.getBoundingClientRect()
      if (!inView(r) || el.dataset.cxPart === state || !el.checkVisibility({ visibilityProperty: true })) continue
      el.dataset.cxPart = state
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2
      // icons: an svg drawn in the control's colour
      for (const s of el.querySelectorAll('svg')) {
        const sr = s.getBoundingClientRect(); if (sr.width < 4 || !inView(sr)) continue
        const cs = getComputedStyle(s.querySelector('path, circle, rect, polygon, line') || s)
        const paint = cs.fill !== 'none' && !cs.fill.startsWith('url') ? cs.fill : cs.stroke
        if (!paint || paint === 'none' || paint.startsWith('url')) continue
        const c = rgba(paint); if (c[3] === 0) continue
        const g = ground(s, sr.left + sr.width / 2, sr.top + sr.height / 2, true)
        if (g.why !== 'covered') push(s, 'icon', g.bg ? blend(c, g.bg) : c.slice(0, 3), g, { role: 'icon', size: Math.round(sr.width) })
      }
      const cs = getComputedStyle(el)
      // control borders: a field whose border is all that marks it
      if (el.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]), select, textarea') && parseFloat(cs.borderBottomWidth) >= 1) {
        const g = ground(el, cx, cy, true), fill = rgba(cs.backgroundColor)
        if (g.bg && (fill[3] === 0 || Math.max(...fill.slice(0, 3).map((v, i) => Math.abs(v - g.bg[i]))) < 8)) push(el, 'border', blend(rgba(cs.borderBottomColor), g.bg), g, { role: 'border', width: parseFloat(cs.borderBottomWidth) })
      }
      // placeholder text
      if (el.placeholder && !el.value) {
        const pc = rgba(getComputedStyle(el, '::placeholder').color), g = ground(el, cx, cy)
        if (g.bg) push(el, 'text', blend(pc, g.bg), g, { role: 'placeholder', size: parseFloat(cs.fontSize), weight: +cs.fontWeight, sample: el.placeholder.slice(0, 30) })
      }
      // focus ring: outline, else a box-shadow ring
      if (state === 'focus' && document.activeElement === el) {
        let c = null, w = 0
        if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) { c = rgba(cs.outlineColor); w = parseFloat(cs.outlineWidth) }
        else if (cs.boxShadow !== 'none') { const m = cs.boxShadow.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}/i), n = cs.boxShadow.match(/(\d+(?:\.\d+)?)px\s*(?:inset)?\s*$/); if (m) { c = rgba(m[0]); w = n ? +n[1] : 2 } }
        if (c && c[3] > 0) { // read the ground where the ring is drawn: just outside the top edge, else the bottom
          const off = cs.outlineStyle !== 'none' ? parseFloat(cs.outlineOffset) || 0 : 0, d = Math.max(1, off + w / 2)
          let g = under(cx, r.top - d); if (g.why === 'ring off screen') g = under(cx, r.bottom + d)
          push(el, 'ring', g.bg ? blend(c, g.bg) : c.slice(0, 3), g, { role: 'ring', width: w })
        }
      }
    }
  }
  if (only) for (const el of document.querySelectorAll('[data-cx-now]')) { delete el.dataset.cxPart; for (const e of el.querySelectorAll('*')) delete e.dataset.cxDone; delete el.dataset.cxDone; doText(el) }
  else doText(document.body)
  doParts(document.body)
  return out
}

// Runs in the page once: the project's colour tokens (custom properties on :root, html or body).
function tokens() {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), out = []
  cv.canvas.width = cv.canvas.height = 1
  const names = new Set()
  const walk = (rules) => { for (const r of rules) { if (r.cssRules) walk(r.cssRules); if (r.selectorText && /(^|,)\s*(:root|html|body)\b/.test(r.selectorText)) for (const p of r.style) if (p.startsWith('--')) names.add(p) } }
  for (const s of document.styleSheets) { try { walk(s.cssRules) } catch {} }
  const root = getComputedStyle(document.documentElement)
  for (const n of names) {
    const v = root.getPropertyValue(n).trim(); if (!v || /^(var|calc)\(/.test(v) && !/\d/.test(v)) continue
    cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#010203'; cv.fillStyle = v
    if (cv.fillStyle === '#010203' && !/^#010203$/i.test(v)) continue
    cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data
    if (d[3] === 255) out.push({ name: n, c: [d[0], d[1], d[2]] })
  }
  return out
}

// Runs in the page: WCAG 2.2 1.4.1 and 1.4.12, and the WCAG 3 draft advisory checks.
function readability() {
  const fails = [], notes = []
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); cv.canvas.width = cv.canvas.height = 1
  const rgba = (s) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]] }
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]) }
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
  const sel = (e) => e.id ? `#${e.id}` : e.tagName.toLowerCase() + [...e.classList].slice(0, 2).map((c) => '.' + c).join('')
  const shown = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 1
  // 1.4.1: a link inside running text, told apart from the words around it by colour alone
  for (const a of document.querySelectorAll('p a[href], li a[href], dd a[href]')) {
    const p = a.parentElement; if (!shown(a) || ![...p.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 2)) continue
    const ca = getComputedStyle(a), cp = getComputedStyle(p)
    const cue = /underline/.test(ca.textDecorationLine) || Math.abs(+ca.fontWeight - +cp.fontWeight) >= 200 || parseFloat(ca.borderBottomWidth) > 0 || ca.fontStyle !== cp.fontStyle || ca.backgroundImage !== 'none'
    if (cue) continue
    const r = ratio(rgba(ca.color), rgba(cp.color))
    if (r < 3) fails.push(`WCAG 2.2 1.4.1: link ${sel(a)} "${a.textContent.trim().slice(0, 30)}" differs from the text around it by colour alone (${r.toFixed(2)}:1, needs 3:1 or an underline)`)
    else notes.push(`WCAG 3 draft, advisory: Hue not relied on: link ${sel(a)} is told apart by colour only (${r.toFixed(2)}:1); an underline makes it plain`)
  }
  // WCAG 3 draft: Text style readable, Blocks of text readable (thresholds are this skill's defaults)
  const seen = new Set()
  for (const e of document.querySelectorAll('p, li, dd, blockquote, td, figcaption, span, a, label, small, button')) {
    if (!shown(e) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue
    const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), body = e.matches('p, li, dd, blockquote, td') && e.textContent.trim().length >= 80
    const key = (msg) => { if (!seen.has(msg)) { seen.add(msg); notes.push(msg) } }
    if (fs < 12) key(`WCAG 3 draft, advisory: Text style readable: ${sel(e)} is ${fs}px; 12 px is the smallest this skill passes`)
    if (body && fs < 16) key(`WCAG 3 draft, advisory: Text style readable: body text ${sel(e)} is ${fs}px; 16 px or more reads better`)
    if (body && cs.lineHeight !== 'normal' && parseFloat(cs.lineHeight) / fs < 1.5) key(`WCAG 3 draft, advisory: Blocks of text readable: ${sel(e)} line height ${(parseFloat(cs.lineHeight) / fs).toFixed(2)}; 1.5 or more`)
    if (body && parseFloat(cs.letterSpacing) / fs < -0.01) key(`WCAG 3 draft, advisory: Text style readable: ${sel(e)} letter spacing ${(parseFloat(cs.letterSpacing) / fs).toFixed(3)}em is tight for body text`)
  }
  // 1.4.12: raise text spacing to the WCAG values; nothing may get cut off
  const cut = (e) => { const cs = getComputedStyle(e); return /hidden|clip/.test(cs.overflow + cs.overflowX + cs.overflowY) && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) }
  const boxes = [...document.querySelectorAll('body *')].filter((e) => shown(e) && e.textContent.trim() && e.clientHeight > 0 && !e.closest('[role=marquee], [aria-hidden="true"]'))
  const before = new Set(boxes.filter(cut))
  const st = document.createElement('style'); st.textContent = '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}'
  document.head.append(st)
  for (const e of boxes) if (!before.has(e) && cut(e) && ![...e.children].some((c) => cut(c))) fails.push(`WCAG 2.2 1.4.12: ${sel(e)} "${e.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)}" is cut off once text spacing is raised: let the box grow instead of fixing its height`)
  st.remove()
  return { fails: [...new Set(fails)].slice(0, 15), notes: notes.slice(0, 15) }
}

async function measure(p, state, only = false) {
  const H = await p.evaluate(() => document.documentElement.scrollHeight), vh = p.viewportSize().height, all = []
  if (only) return p.evaluate(collect, { state, only: true })
  for (let y = 0; y < H; y += Math.round(vh * 0.8)) {
    await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(80)
    all.push(...(await p.evaluate(collect, { state, only: false })))
  }
  await p.evaluate(() => scrollTo(0, 0))
  return all
}

// One page at one width and scheme: rest, then focus, hover and active on up to 30 controls.
async function page(p, url, { scheme, width, states }) {
  const rows = await measure(p, 'rest')
  if (!states) { for (const r of rows) Object.assign(r, { scheme, vw: width }); return rows }
  const n = await p.evaluate(() => { let i = 0; for (const e of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab]')) { if (i >= 30) break; const r = e.getBoundingClientRect(); if (r.width > 1 && e.checkVisibility({ visibilityProperty: true }) && !e.closest('[inert]')) e.dataset.cx = i++ } return i })
  await p.keyboard.press('Tab') // keyboard modality, so :focus-visible styles apply
  for (const state of ['focus', 'hover', 'active']) {
    for (let i = 0; i < n; i++) {
      const loc = p.locator(`[data-cx="${i}"]`)
      try {
        // From the top each time, scrolling only as far as needed, so a sticky header is read over the
        // page's own top and not over whatever a scroll put under it.
        await p.evaluate(() => scrollTo(0, 0))
        await loc.evaluate((e) => { const r = e.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) e.scrollIntoView({ block: 'nearest' }) })
        if (state === 'focus') await loc.evaluate((e) => e.focus({ preventScroll: true }))
        else { await loc.hover({ timeout: 1000, force: true }); if (state === 'active') await p.mouse.down() }
        await p.waitForTimeout(state === 'active' ? 120 : 320)
        await loc.evaluate((e) => (e.dataset.cxNow = '1'))
        rows.push(...(await measure(p, state, true)))
        await loc.evaluate((e) => delete e.dataset.cxNow)
      } catch {}
      if (state === 'active') { await p.mouse.move(1, 1); await p.mouse.up() }
      if (p.url().split('#')[0] !== url.split('#')[0]) { await p.goto(url, { waitUntil: 'load' }); break } // an action left the page
    }
    if (state === 'focus') await p.evaluate(() => document.activeElement?.blur())
  }
  for (const r of rows) Object.assign(r, { scheme, vw: width })
  return rows
}

export async function run({ base, pages, opts }) {
  const pw = await playwright(), name = engineName(), b = await pw[name].launch()
  const widths = String(opts.widths || '1440,390').split(',').map(Number)
  const rows = [], extra = [], loaded = new Set()
  let palette = []
  for (const w of widths) {
    for (const scheme of ['light', 'dark']) {
      const c = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' }), p = await c.newPage()
      await p.addInitScript(() => addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{pointer-events:auto!important;transition-duration:0s!important}'; document.head.append(s) }))
      for (const u of pages) {
        try { await p.goto(base + u, { waitUntil: 'load', timeout: 30000 }) } catch { extra.push(`FAIL ${w} ${u}: did not load`); continue }
        await p.waitForTimeout(300)
        if (scheme === 'dark') { // only when the page has its own dark scheme
          const sig = (pg) => pg.evaluate(() => [document.body, document.documentElement].map((e) => getComputedStyle(e).color + getComputedStyle(e).backgroundColor).join())
          const lc = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: 'light' }), lp = await lc.newPage()
          await lp.goto(base + u, { waitUntil: 'load' }).catch(() => {}); const same = (await sig(lp).catch(() => '')) === (await sig(p)); await lc.close()
          if (same) continue
        } else {
          loaded.add(u)
          if (!palette.length) palette = await p.evaluate(tokens)
          if (w === widths[0]) { const r = await p.evaluate(readability); extra.push(...r.fails.map((f) => `FAIL ${w} ${u} ${f}`), ...r.notes.map((f) => `advisory ${w} ${u} ${f}`)) }
        }
        rows.push(...(await page(p, base + u, { scheme, width: w, states: w === widths[0] })).map((r) => ({ ...r, page: u })))
      }
      await c.close()
    }
  }
  await b.close()
  return { rows, extra, palette, loaded, name }
}

export function report({ rows, extra, palette }) {
  const groups = new Map()
  for (const r of rows) {
    const k = [r.example ? 'ex' : '', r.kind, r.why || hex(r.txt) + hex(r.bg), r.size, r.weight, r.role, r.kind === 'ring' ? r.width : ''].join('|')
    const g = groups.get(k) || { ...r, states: new Set(), widths: new Set(), schemes: new Set(), pages: new Set(), sels: new Set(), n: 0 }
    g.sels.add(r.sel); g.pages.add(r.page); g.states.add(r.state); g.widths.add(r.vw); g.schemes.add(r.scheme); g.n++; groups.set(k, g)
  }
  const fails = [], checks = [], passes = []
  for (const g of groups.values()) {
    const pg = [...g.pages], where = `${pg.length > 3 ? `${pg.slice(0, 3).join(' ')} and ${pg.length - 3} more` : pg.join(' ')} ${[...g.widths].join('+')} ${[...g.schemes].join('+')} ${[...g.states].join('+')} ${g.sel}${g.sample ? ` "${g.sample}"` : ''}${g.sels.size > 1 ? ` (same pair on ${[...g.sels].slice(1, 4).join(', ')}${g.sels.size > 4 ? ` and ${g.sels.size - 4} more` : ''})` : ''}`
    const what = g.kind === 'text' ? `${g.size}px ${g.weight} ${g.role} text` : g.kind === 'ring' ? `focus ring ${g.width}px` : g.kind === 'icon' ? `icon ${g.size}px` : 'field border'
    if (g.why) { checks.push(`check: ${where}: ${what} ${g.why}; not measured, check by eye`); continue }
    const need = needs(g), lc = apca(g.txt, g.bg), r = ratio(g.txt, g.bg)
    if (g.example) { passes.push(`example ${where}: ${hex(g.txt)} on ${hex(g.bg)}, ${what}, ${r.toFixed(2)}:1, Lc ${lc.toFixed(1)} (marked data-contrast-example: shown on purpose as the thing not to do; read it in the report, never as a pass)`); continue }
    if (g.role === 'disabled') { passes.push(`exempt ${where}: ${hex(g.txt)} on ${hex(g.bg)}, ${what}, ${r.toFixed(2)}:1, Lc ${lc.toFixed(1)} (disabled: WCAG 2.2 and APCA Bronze exempt it)`); continue }
    const aOk = Math.abs(lc) >= need.lc, wOk = r >= need.wc
    const line = `${where}: ${hex(g.txt)} on ${hex(g.bg)}, ${what}. WCAG 2.2 ${r.toFixed(2)}:1 ${wOk ? 'pass' : 'fail'} (needs ${need.wc}). APCA Lc ${lc.toFixed(1)} ${met(lc) ? 'meets ' + met(lc) : 'meets no level'}, ${aOk ? 'pass' : 'fail'} (needs ${need.lc}).${aOk !== wOk ? ' APCA and WCAG 2.2 disagree.' : ''}`
    if (aOk && wOk) passes.push('pass ' + line)
    else fails.push(`FAIL ${line} Fix: ${fixFor(g, need, palette) || 'no step within reach; change the background'}.`)
  }
  const ex = extra.filter((x) => x.startsWith('FAIL')), adv = extra.filter((x) => !x.startsWith('FAIL'))
  return { lines: [...fails, ...ex, ...checks, ...adv, ...passes], fails: fails.length + ex.length, checks: checks.length, pairs: groups.size - checks.length }
}

if (process.argv.includes('--self-test')) {
  const assert = (await import('node:assert')).strict, near = (a, b, t = 0.1) => assert.ok(Math.abs(a - b) <= t, `${a} vs ${b}`)
  near(apca([0, 0, 0], [255, 255, 255]), 106.04); near(apca([255, 255, 255], [0, 0, 0]), -107.88)
  near(apca([136, 136, 136], [255, 255, 255]), 63.1); near(apca([255, 255, 255], [0, 119, 204]), -77.1); near(apca([118, 118, 118], [255, 255, 255]), 71.6)
  near(ratio([118, 118, 118], [255, 255, 255]), 4.54, 0.01); near(ratio([0, 0, 0], [0, 119, 204]), 4.51, 0.01)
  // the polarity rule: black on mid blue never gets "use white" as its fix
  const p = { kind: 'text', txt: [0, 0, 0], bg: [0, 119, 204], size: 16, weight: 600, role: 'other' }
  const f = fixFor(p, needs(p), [{ name: '--white', c: [255, 255, 255] }, { name: '--sky', c: [140, 200, 255] }])
  assert.match(f, /background --sky/); assert.doesNotMatch(f, /--white/)
  assert.deepEqual(needs({ kind: 'text', role: 'body', weight: 300, size: 16 }), { lc: 90, wc: 4.5 })
  assert.deepEqual(needs({ kind: 'ring', role: 'ring', width: 6 }), { lc: 15, wc: 3 })
  console.log('contrast.mjs self-test passed'); process.exit(0)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t = await target('usage: node contrast.mjs <url|build-dir> [paths...] [--widths=1440,390] [--fails]')
  const res = await run(t); t.close()
  const { lines, fails, checks, pairs } = report(res)
  for (const l of lines) if (!t.opts.fails || !/^(pass|exempt)/.test(l)) console.log(l)
  const vacuous = pairs === 0
  console.log(`\n${res.name}: ${pairs} pairs on ${res.loaded.size} pages, ${fails} fail, ${checks} not measured.${vacuous ? ' No pair measured: that is a failure, not a pass.' : ''}`)
  process.exit(fails || vacuous ? 1 : 0)
}

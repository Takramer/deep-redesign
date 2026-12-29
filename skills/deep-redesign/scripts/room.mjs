// Room to read, on every page and in every menu it opens: no words on words, no knob, icon or button lying on words,
// and words at least 6 px off the sides and 4 px off the top and foot of the box they sit in. align.mjs looks at the page
// as it loads and flags words within 2 px of an edge; this opens what is closed and asks for real room.
// node room.mjs <url|folder> [pages...] [--widths=390,768,1440] [--dark] [--ignore=regex]
// Meant to touch (a price printed on its tag)? Mark it data-optical="why", or pass --ignore for a selector you cannot edit.
import { playwright, target, finish, engineName } from './lib.mjs'
const { base, pages, close, opts } = await target('usage: node room.mjs <url|folder> [pages...] [--widths=390,768,1440] [--dark] [--ignore=regex]')
const widths = String(opts.widths || '390,768,1440').split(',').map(Number), skip = opts.ignore ? new RegExp(opts.ignore) : null
const measure = () => {
  const T = [], bad = [], vis = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest('.sr, .vh, .sr-only, .visually-hidden, [data-optical]');
  const nm = e => { const o = []; for (let q = e; q && q !== document.body && o.length < 3; q = q.parentElement) o.unshift(q.tagName.toLowerCase() + (typeof q.className === 'string' && q.className.trim() ? '.' + q.className.trim().split(/\s+/).slice(0, 2).join('.') : '')); return o.join(' > '); };
  const clip = (e, r) => { let [l, t, R, B] = [r.left, r.top, r.right, r.bottom]; for (let q = e; q && q !== document.documentElement; q = q.parentElement) { const s = getComputedStyle(q); if (s.overflowX !== 'visible' || s.overflowY !== 'visible' || s.clipPath !== 'none') { const c = q.getBoundingClientRect(); l = Math.max(l, c.left); t = Math.max(t, c.top); R = Math.min(R, c.right); B = Math.min(B, c.bottom); } } return R - l > 2 && B - t > 2 ? { left: l, top: t, right: R, bottom: B } : null; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), g = document.createRange();
  while (w.nextNode()) { const e = w.currentNode.parentElement, t = w.currentNode.data.trim(); if (!t || /^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(e.tagName) || !vis(e)) continue; g.selectNodeContents(w.currentNode); const fs = parseFloat(getComputedStyle(e).fontSize);
    for (const r of g.getClientRects()) { if (r.width < 3 || r.height < 6) continue; const c = clip(e, r); if (!c) continue; const mid = (r.top + r.bottom) / 2; T.push({ e, t: t.slice(0, 34), l: c.left, r: c.right, a: Math.max(c.top, mid - fs * .38), z: Math.min(c.bottom, mid + fs * .38) }); } }
  const top = (x, y, e) => { if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return true; const h = document.elementsFromPoint(x, y); const i = h.findIndex(q => q === e || e.contains(q)); if (i < 0) return getComputedStyle(e).pointerEvents === 'none'; for (const q of h.slice(0, i)) if (!q.contains(e)) { const m = getComputedStyle(q); if (m.backgroundColor !== 'rgba(0, 0, 0, 0)' && !/, 0(\.\d+)?\)$/.test(m.backgroundColor)) return false; } return true; };
  const cross = (p, q) => [Math.min(p.r, q.r) - Math.max(p.l, q.l), Math.min(p.z, q.z) - Math.max(p.a, q.a)];
  // words on words
  T.sort((p, q) => p.a - q.a); for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length && T[j].a < T[i].z; j++) { const p = T[i], q = T[j]; if (p.e === q.e) continue; const [x, y] = cross(p, q); if (x > 2 && y > 2) { const cx = Math.max(p.l, q.l) + x / 2, cy = Math.max(p.a, q.a) + y / 2; if (top(cx, cy, p.e) && top(cx, cy, q.e)) bad.push(['words on words', nm(p.e) + ' | ' + nm(q.e), `"${p.t}" and "${q.t}" by ${x.toFixed(0)}x${y.toFixed(0)}`]); } }
  // a small shape on words
  for (const s of document.querySelectorAll('svg, img, [class*=knob], [class*=handle], [class*=grip], button, [role=button]')) { if (!vis(s) || s.closest('svg') !== (s.tagName === 'svg' ? s : null) && s.closest('svg')) continue; const r = s.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.width > 160 || r.height > 160) continue; const c = clip(s, r); if (!c) continue; const box = { l: c.left, r: c.right, a: c.top, z: c.bottom };
    for (const p of T) { if (s.contains(p.e)) continue; const [x, y] = cross(p, box); if (x > 2 && y > 2) { const cx = Math.max(p.l, box.l) + x / 2, cy = Math.max(p.a, box.a) + y / 2; if (top(cx, cy, p.e) && top(cx, cy, s)) bad.push(['shape on words', nm(s) + ' | ' + nm(p.e), `on "${p.t}" by ${x.toFixed(0)}x${y.toFixed(0)}`]); } } }
  // words against the edge of the box they sit in
  const solid = c => c && c !== 'transparent' && !/, 0\)$/.test(c);
  for (const p of T) { for (let q = p.e, k = 0; q && q !== document.body && k < 6; q = q.parentElement, k++) { const s = getComputedStyle(q), up = q.parentElement && getComputedStyle(q.parentElement); if (s.display === 'inline') continue; const line = d => parseFloat(s[`border${d}Width`]) > 0 && s[`border${d}Style`] !== 'none' && solid(s[`border${d}Color`]), fill = solid(s.backgroundColor) && s.backgroundColor !== up?.backgroundColor; if (!fill && !line('Left') && !line('Top') && !line('Bottom') && !line('Right')) continue;
      const r = q.getBoundingClientRect(); if (r.width > innerWidth - 4 && !line('Top') && !line('Bottom')) break; const m = [['left', p.l - r.left, 6, fill || line('Left')], ['right', r.right - p.r, 6, fill || line('Right')], ['top', p.a - r.top, 4, fill || line('Top')], ['bottom', r.bottom - p.z, 4, fill || line('Bottom')]]; for (const [d, v, min, on] of m) if (on && v < min && v > -40) bad.push(['tight ' + d, nm(q), `"${p.t}" ${v.toFixed(1)} px`]); break; } }
  return { bad, n: T.length }; };
const b = await (await playwright())[engineName()].launch(), found = new Map(); let screens = 0, words = 0
const note = (r, at) => { screens++; words += r.n; for (const [kind, who, what] of r.bad) { if (skip?.test(who)) continue; const k = kind + who, f = found.get(k); f ? f.n++ : found.set(k, { kind, who, what, at, n: 1 }) } }
const CLOSED = '[aria-expanded=false]:visible, [aria-haspopup]:visible, details:not([open]) > summary:visible'
const work = widths.flatMap((w) => (opts.dark ? ['light', 'dark'] : ['light']).flatMap((scheme) => pages.map((page) => [w, scheme, page])))
await Promise.all(Array.from({ length: 4 }, async () => { while (work.length) {
  const [w, scheme, page] = work.shift(), c = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce', hasTouch: w < 800 }), p = await c.newPage(), at = `${page} ${w}${scheme === 'dark' ? ' dark' : ''}`
  try {
    const load = async () => { const r = await p.goto(base + (page.startsWith('/') ? page : '/' + page), { waitUntil: 'load' }); if (r && r.status() >= 400) throw Error('status ' + r.status()); await p.waitForTimeout(350) }
    await load(); note(await p.evaluate(measure), at)
    const url = p.url(), n = Math.min(8, await p.locator(CLOSED).count())
    for (let i = 0; i < n; i++) { const q = p.locator(CLOSED).nth(i); if (!(await q.count())) break
      const name = ((await q.getAttribute('aria-label')) || (await q.innerText())).trim().slice(0, 24)
      try { await q.click({ timeout: 800 }) } catch { continue }
      await p.waitForTimeout(250); if (p.url() === url) note(await p.evaluate(measure), `${at}, "${name}" open`); await load() } // a fresh page for each menu, so one open menu never hides the next
  } catch (e) { found.set('lost' + at, { kind: 'did not load', who: at, what: e.message.split('\n')[0], at, n: 1 }) }
  await c.close() } }))
await b.close(); close()
if (!words) found.set('none', { kind: 'counted nothing', who: 'no words found', what: 'a pass on nothing is a failure', at: base, n: 1 })
finish([...found.values()].sort((p, q) => p.kind.localeCompare(q.kind) || q.n - p.n).map((f) => `${f.kind} [${f.n}] ${f.who}: ${f.what}  @ ${f.at}`), `room: ok, ${screens} screens, ${words} lines of words`)

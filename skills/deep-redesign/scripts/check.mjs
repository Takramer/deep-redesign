// One command that proves the checks still catch what they claim to:  node check.mjs
// Runs each script's own self-check, then widths.mjs on the fixtures: fixtures/defects must fail with
// a sideways scroll and a broken held line, fixtures/clean must pass at all 11 widths. Then contrast,
// keyboard and layout-shift on fixtures/a11y: each known fault found, and good.html clean.
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url)), fx = (n) => path.join(here, 'fixtures', n)
const node = (...a) => spawnSync(process.execPath, a.map((x, i) => (i === 0 ? path.join(here, x) : x)), { encoding: 'utf8' })
const fails = []
const expect = (label, r, code, ...must) => {
  const out = r.stdout + r.stderr
  if (r.status !== code) return fails.push(`${label}: exit ${r.status}, wanted ${code}\n${out.trim()}`)
  const miss = must.filter((m) => !m.test(out))
  if (miss.length) return fails.push(`${label}: no line matching ${miss.join(' ')}\n${out.trim()}`)
  console.log(`ok  ${label}`)
}

expect('lib.mjs self-check', node('lib.mjs'), 0)
expect('motion-trace.mjs self-check', node('motion-trace.mjs', '--self-check'), 0)
expect('taste.mjs self-test', node('taste.mjs', '--self-test'), 0)
expect('align.mjs self-test (defects and clean fixtures)', node('align.mjs', '--self-test'), 0)
expect('widths.mjs flags the defects fixture', node('widths.mjs', fx('defects'), '--hold=.holdbad'), 1, /^320 \/: scrolls sideways/m, /^390 \/: "\.holdbad" wraps/m)
expect('widths.mjs passes the clean fixture', node('widths.mjs', fx('clean'), '--hold=.hold'), 0)
expect('contrast.mjs self-check (APCA and WCAG maths, polarity rule)', node('contrast.mjs', '--self-test'), 0)
expect('contrast.mjs finds every known fault', node('contrast.mjs', fx('a11y'), '/contrast'), 1,
  /^FAIL .*#muted-body.*#767676 on #ffffff.*4\.54:1 pass.*Lc 71\.6 meets 60, fail \(needs 75\)\. APCA and WCAG 2\.2 disagree\. Fix: text --ink-2 #595959/m,
  /^FAIL .*#faint-label.*3\.54:1 fail.*Lc 63\.1 meets 60, pass.*disagree/m,
  /^FAIL .*#thin-body.*16px 300 body.*needs 90.*weight 400 or more/m,
  /^FAIL .*#black-btn.*#000000 on #0077cc.*4\.51:1 pass.*Lc 32\.5.*disagree\. Fix: background --sky #8cc8ff/m,
  /^FAIL .*focus #ring: #cccccc on #ffffff, focus ring 2px.*Lc 27\.3/m,
  /^FAIL .*hover.*#hov.*#bbbbbb on #ffffff/m,
  /^FAIL .* dark rest #dim.*#6e6e6e on #121212.*Lc -25\.9.*Fix: text --snow/m,
  /^FAIL .*1\.4\.1: link #hue/m, /^FAIL .*1\.4\.12: #tight/m,
  /^check: .*#over.*gradient/m, /^advisory .*#tiny is 11px/m,
  /^pass .*#white-btn.*#ffffff on #0077cc.*4\.66:1 pass.*Lc -77\.1/m, /^pass .*#big.*48px.*Lc 63\.1.*needs 45/m, /^exempt .*#dis/m, /^example .*#example.*#b0b0b0 on #ffffff/m)
expect('contrast.mjs passes the clean page', node('contrast.mjs', fx('a11y'), '/good'), 0)
expect('keyboard.mjs finds every known fault', node('keyboard.mjs', fx('a11y'), '/keys'), 1,
  /#skip.*never reached by Tab/, /#jump.*tabindex=3/, /#fake.*looks clickable/, /#rolebtn.*role=button/,
  /#vanish.*focus lost/, /#open.*Tab leaves the open dialog/, /#open.*does not come back/)
expect('keyboard.mjs passes the clean page', node('keyboard.mjs', fx('a11y'), '/good'), 0)
expect('layout-shift.mjs finds the late banner and the late result', node('layout-shift.mjs', fx('a11y'), '/shift'), 1,
  /^390 \/shift: layout shift 0\.\d+ on load, over 0\.05/m, /^390 \/shift: shift .* with no input, after button#load-more/m)
expect('layout-shift.mjs passes the clean page', node('layout-shift.mjs', fx('a11y'), '/good'), 0)

if (fails.length) { console.error('\n' + fails.join('\n\n')); process.exit(1) }
console.log('All checks catch their faults and pass the clean fixture.')

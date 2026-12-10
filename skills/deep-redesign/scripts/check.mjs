// One command that proves the checks still catch what they claim to:  node check.mjs
// Runs each script's own self-check, then widths.mjs on the fixtures: fixtures/defects must fail with
// a sideways scroll and a broken held line, fixtures/clean must pass at all 11 widths.
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url)), fx = (n) => path.join(here, 'fixtures', n)
const node = (...a) => spawnSync(process.execPath, a.map((x, i) => (i === 0 ? path.join(here, x) : x)), { encoding: 'utf8' })
const fails = []
const expect = (label, r, code, ...must) => {
  const out = r.stdout + r.stderr
  if (r.status !== code) return fails.push(`${label}: exit ${r.status}, wanted ${code}\n${out.trim()}`)
  for (const m of must) if (!m.test(out)) fails.push(`${label}: no line matching ${m}\n${out.trim()}`)
  console.log(`ok  ${label}`)
}

expect('lib.mjs self-check', node('lib.mjs'), 0)
expect('motion-trace.mjs self-check', node('motion-trace.mjs', '--self-check'), 0)
expect('taste.mjs self-test', node('taste.mjs', '--self-test'), 0)
expect('align.mjs self-test (defects and clean fixtures)', node('align.mjs', '--self-test'), 0)
expect('widths.mjs flags the defects fixture', node('widths.mjs', fx('defects'), '--hold=.holdbad'), 1, /^320 \/: scrolls sideways/m, /^390 \/: "\.holdbad" wraps/m)
expect('widths.mjs passes the clean fixture', node('widths.mjs', fx('clean'), '--hold=.hold'), 0)

if (fails.length) { console.error('\n' + fails.join('\n\n')); process.exit(1) }
console.log('All checks catch their faults and pass the clean fixture.')

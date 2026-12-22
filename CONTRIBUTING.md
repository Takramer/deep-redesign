# Contributing to deep-redesign

Thanks for helping. Small, clear changes are easiest to merge.

## Run it locally

deep-redesign is a Claude skill, so most of it is markdown. To try your edits, copy the skill and agents into `~/.claude` as the README describes under "Claude Code, by hand", then run it in Claude Code.

The check scripts need Playwright. Install it once:

```sh
cd skills/deep-redesign/scripts
npm install && npx playwright install
```

## Run the checks

```sh
node scripts/check.mjs
```

Run it from `skills/deep-redesign`. It runs each self-check, and runs the scripts on fixtures with known faults and on a clean one.

## What to send

- **Bug:** open a PR with a repro. For a script, add a fixture with the fault. For the skill text, show the prompt and what Claude did instead.
- **New feature:** open an issue first, so we can agree on it before you write it.
- One change per PR.
- Keep the existing style: plain words, short sentences, no emoji.

# Automation — friction removed (v0.3.0)

Director only says **impressed** or **displeased** and what. CEO maintains points.
Nobody manually does +1 / -1 bookkeeping unless CEO overrides.

## One command installs everything

```bash
npx agent-penalty-reward init --all my-project Research UI/UX Audit Coder CEO
# existing scorecard? same command adds missing tool files, hooks, GitHub Action
npx agent-penalty-reward install all
```

Creates/updates: `.agent-scorecard.json`, `AGENT-SCORECARD.md`, Muse skill,
`CLAUDE.md` + `.claude/settings.json` hooks, `GEMINI.md`, `AGENTS.md`,
Cursor rule + `.cursor/hooks.json`, `.agent-penalty-reward/brief.sh`,
`.github/workflows/agent-scorecard.yml`. Idempotent: appends/hooks dedupe.

## Verdict: Director speaks, CEO allocates

```bash
apr verdict impressed "Coder C" founder/review and services components impressed me
apr verdict displeased "UI/UX,Research" approved average hero
apr verdict impressed Research --dry-run found the component   # suggest only
apr verdict displeased CEO --points 2 relayed average as clean # CEO override
```

CEO allocation heuristics: base 1 credit; strong signals (amazing, loved,
terrible, very bad, hardest) 2; exceptional signals (masterpiece, flawless,
transformative) 3; multiple credited pieces 2; fixing own mistake 0.
Every allocation prints its reasoning before the company announcement.
Multiple agents comma-separated get attributed individually in one verdict.
Manual `apr penalty|reward` still exists for exact CEO bookkeeping.

## Hooks auto-brief standings

- Claude Code: `.claude/settings.json` `SessionStart` + `UserPromptSubmit`
  run `npx --yes agent-penalty-reward brief`, so standings enter context
  automatically. Existing settings/hooks are merged, never overwritten.
- Cursor: `.cursor/hooks.json` `sessionStart` + `beforeSubmitPrompt`.
  If your Cursor version uses different hook names, keep the command and
  rename events; the always-apply rule still carries the system.
- Generic/Antigravity/Muse: `.agent-penalty-reward/brief.sh [agent]`
  wire into any session-start/pre-prompt hook; templates instruct CEO to
  include `apr brief <agent>` in every spawn brief where hooks unsupported.

## GitHub Action + PR scorecard comment

`apr install github` writes `.github/workflows/agent-scorecard.yml`.
On PRs touching scorecard files it runs `apr pr-comment`, which creates or
updates one marker comment (`agent-penalty-reward:scorecard`) with full
worst-first standings, Director/CEO framing, comeback paths. Needs default
`GITHUB_TOKEN` with `pull-requests: write` (declared in workflow).
Local preview: `apr pr-comment --print`.

## Demo story

```bash
apr demo   # in-memory, no files touched
```

Prints demotions, a 2-credit promotion, CEO demotion, bottom comeback brief.

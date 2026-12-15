# Automation — automatic points (v0.6.0)

**Nobody bookkeeps by hand.** The main agent watches subagents: completions
become pending work automatically. The Director talks normally —
impressed/displeased in ordinary chat — and points allocate themselves.

- Claude Code (`apr init --all`): `SubagentStop` hook records each subagent
  completion pending; `UserPromptSubmit` hook parses Director input and
  allocates to mentioned agents, else all unsettled pending work, else CEO.
- Cursor: `beforeSubmitPrompt` director-input hook + brief hooks.
- Generic tools: append JSON lines to `.agent-penalty-reward/events.jsonl`
  (`subagent-completed`, `director-input`) and run `apr watch`
  (`--once` drains and exits; default keeps watching).
- `apr pending` shows unsettled work. No points before the Director verdict;
  neutral chat/questions move nothing; duplicates deduped by event id.
- Manual `apr verdict` remains an override, never the normal path.

# Automation — friction removed (v0.4.0)

Director only says **impressed** or **displeased** and what. Solo main agent maintains own point card; multi CEO maintains company points.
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

## Modes — solo and multi (read AGENT-SCORECARD.md mode first)

**Solo mode** (one main agent): own point card, title, debt, and social
standing with the Director. No company table, nobody to hide behind.
Director says impressed/displeased and what; main agent bookkeeps honestly:
`apr verdict displeased <reason>` (agent optional), `apr brief` (no agent).
State title/balance/debt in every report while in debt. Ladder: Trusted
Right Hand (+3) → Main Agent, Good Standing (+1) → Main Agent (0) → Main
Agent on Probation (-1) → Demoted Main Agent (-2) → Final Warning (-3) →
Termination Review (-4 or less). Demotion teeth: stricter self-checks,
reduced discretion, evidence before claims.

**Multi mode** (agent team): main agent is CEO tracking all agents,
standings worst-first, every promotion/demotion announced in front of the
whole company, CEO demotable too, comeback work assigned bottom first.
`apr verdict displeased <agent[,agent]> <reason>`, `apr brief <agent>`.

**Switching, no friction:** `apr init --mode solo|multi|auto`
(auto: 0-1 agent solo, 2+ multi), `apr mode [solo|multi|auto] [agent]`.
Existing scorecards migrate to multi. Adding a second agent in solo
auto-switches to multi (main agent becomes CEO). All balances/history are
preserved across switches; dormant agents restore when multi returns.
Same verdict workflow, brief, standings, hooks, and PR comment in both modes.

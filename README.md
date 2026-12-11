# agent-penalty-reward

[![npm version](https://img.shields.io/npm/v/agent-penalty-reward.svg)](https://www.npmjs.com/package/agent-penalty-reward)
[![npm downloads](https://img.shields.io/npm/dm/agent-penalty-reward.svg)](https://www.npmjs.com/package/agent-penalty-reward)
[![license](https://img.shields.io/npm/l/agent-penalty-reward.svg)](./LICENSE)
[![node](https://img.shields.io/node/v/agent-penalty-reward.svg)](https://nodejs.org)

Penalty/reward social system for multi-agent AI work. Public scorecard, shame intentional, rewards cancel penalties. Like training: agents see every other agent's penalties, feel the gap to clean agents, and work to earn rewards back.

Works with **Muse, Claude Code, Antigravity / Gemini, Cursor**, and any tool that reads `AGENTS.md`. Zero dependencies, Node >= 18.

## Install

```bash
npm install -g agent-penalty-reward   # gives `apr` and `agent-penalty-reward`
# or no install:
npx agent-penalty-reward --help
```

## Quick start

```bash
cd your-project
apr init my-project Research UI/UX Audit Coder Conductor
apr install claude-code        # or: muse | antigravity | gemini | cursor | generic
apr penalty Research "approved average hero pattern"
apr reward Research "found component that impressed"
apr standings
apr brief Research             # paste into the agent's next brief
```

State lives in your repo: `.agent-scorecard.json` (source of truth) + `AGENT-SCORECARD.md` (generated, human/agent readable). Commit both. Standings persist across sessions and tools.

`apr standings` prints the public scorecard, worst first, so penalised agents sit at the top where everyone sees them:

```markdown
| Agent | Penalties | Rewards | Net |
|---|---|---|---|
| Research | 2 (approved average hero pattern; not hunting new components) | 0 | -2 |
| UI/UX | 2 (approved average hero pattern; not Apple-level feel) | 0 | -2 |
| Conductor | 1 (relayed average work as clean) | 0 | -1 |
| Audit | 0 | 0 | 0 |
| Coder | 0 | 0 | 0 |
```

## Commands

| Command | What it does |
|---|---|
| `apr init [project] [agent...]` | Create scorecard with named agents |
| `apr standings` | Print public scorecard, worst first |
| `apr penalty <agent> <reason...>` | Record a penalty with its reason |
| `apr reward <agent> <reason...>` | Record a reward, cancels one penalty |
| `apr brief [agent]` | Standings text to paste into an agent brief |
| `apr history` | Penalty/reward log, oldest first |
| `apr install <tool>` | Install rules into your AI tool's config |
| `apr --help` / `apr --version` | Help / version |

## Tool installers

| Tool | Command | What it writes |
|---|---|---|
| Muse | `apr install muse` | `agent-penalty-reward-SKILL.md` skill file |
| Claude Code | `apr install claude-code` | snippet appended to `CLAUDE.md` |
| Antigravity / Gemini | `apr install antigravity` | snippet appended to `GEMINI.md` + `AGENTS.md` |
| Cursor | `apr install cursor` | `.cursor/rules/agent-penalty-reward.mdc` (alwaysApply) |
| Generic / Codex / others | `apr install generic` | snippet appended to `AGENTS.md` |

Installers are idempotent and initialise a scorecard if none exists.

## Rules

- **Public scorecard.** Every agent reads full standings before starting. No private standings.
- **Shame is intentional.** Penalised agents know clean agents sit above them.
- **One reward cancels one penalty.** Net = rewards − penalties.
- **Rewards only when the human is impressed.** Never self-award, never for completing work or fixing own mistakes. Average earns nothing.
- **Conductor included.** The main agent takes penalties too. No exemption.
- **Penalties actually work:** stricter next brief, reduced discretion/approval authority, replacement instead of polish. Persist until a reward cancels them.
- **Attribution by actual responsibility:** who proposed, who approved, who built, who relayed. Faithful execution of a bad plan is not the builder's penalty. Scope check before penalising anyone.
- **Acknowledge standing** in every agent log note/report. Include `apr brief <agent>` in every spawn brief.

Honest mechanism: this is not literal model-weight training. It works through persistent public context, stricter instructions, and replacement consequences relayed in every brief.

## Library use

```js
const apr = require('agent-penalty-reward');
const card = apr.load(process.cwd()) || apr.emptyScorecard('demo');
apr.addPenalty(card, 'Research', 'reused settled pattern');
apr.save(process.cwd(), card);
console.log(apr.brief(card, 'Research'));
```

## Author

Akshat Dubey ([@FL1CKfps](https://github.com/FL1CKfps))

## License

MIT

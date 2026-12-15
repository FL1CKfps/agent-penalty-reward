# Changelog

## 0.6.1

- README now shows the current version prominently at the very top.

## 0.6.0

- **Automatic points — main agent watches subagents, Director chat allocates.** Subagent completions are recorded as pending work automatically (Claude Code `SubagentStop` hook installed by `init --all`, Cursor prompt hook, generic `.agent-penalty-reward/events.jsonl` + `apr watch`). The Director's ordinary impressed/displeased input is parsed by the `UserPromptSubmit` hook (`apr hook user-prompt`) and points allocate themselves to mentioned agents, else all unsettled subagent work, else solo main agent / CEO. No points before the Director verdict; neutral chat and questions move nothing; duplicate events deduped; settled work marked with its verdict. Manual `apr verdict` is an override only.
- CLI: `apr watch [--events file] [--once]`, `apr pending`, `apr director-input "<text>"`, `apr hook user-prompt|subagent-stop` (stdin JSON, never breaks the host tool).
- Library: `parseDirectorInput`, `recordSubagentEvent`, `processDirectorInput`, `processWatchEvent`, `pendingWork`, `watchStatus`. Scorecards gain `watch: {pending, processed}` (migrated automatically).

## 0.5.0

- ⭐ **Templates (star feature): 20 ready-made companies** — startup, solo founder, hackathon, product squad, engineering pod, design studio, agency, open source, research lab, content, sales, support, student project, indie hacker, devops/oncall, data/ML, marketing, enterprise, remote-async, bug bounty. Each ships roster, Director title, house rules, season length, scoring, badges. `apr templates`, `apr template show|apply <id>`, `apr init --template <id>`. Library `TEMPLATES`, `listTemplates`, `getTemplate`, `applyTemplate`. Guide: docs/TEMPLATES.md.
- **Auto-verdicts** from tests/CI, review, PR merged/closed, coverage: `apr auto-verdict --agent Name --tests pass --review approved --pr merged`; signals cancel = no allocation. Library `autoVerdict`.
- **Leaderboard + dashboard**: shareable standalone HTML with standings, streaks, badges, balance chart, history. `apr leaderboard`, `apr dashboard`. Library `leaderboardHtml`, `dashboardHtml`, `chartsData`.
- **Streaks & seasons**: promotion/demotion streaks, season start/status/end with champion, archive, balance reset, history kept. Library `streaks`, `startSeason`, `seasonStatus`, `endSeason`.
- **Badges** on top of rank ladder: first promotion, hat trick, comeback, top of company, clean sheet, season champion, in-debt, demotion warning. `apr badges`. Library `BADGES`, `badgesFor`.
- **Announcements**: Slack/Discord/Telegram webhook payloads + send. `apr notify <platform> [--dry-run]`. Library `announcementPayload`, `sendAnnouncement`.
- **Anti-gaming**: no self-reward, optional evidence-required mode, appeals with uphold/overturn reversal. `apr appeal|appeals|resolve-appeal`. Library `appeal`, `resolveAppeal`.
- docs/FEATURES.md + docs/TEMPLATES.md.

## 0.4.0

- Two modes. **Solo:** one main agent tracks its own point card, title, debt, and social standing with the Director (Trusted Right Hand → Main Agent on Probation → Termination Review); agent name optional in verdict/penalty/reward/brief. **Multi:** main agent is CEO tracking all agents with company announcements. `apr init --mode solo|multi|auto`, `apr mode [solo|multi|auto] [agent]`, auto = 0-1 agent solo, 2+ multi.
- Smooth switching: existing scorecards migrate to multi by default; adding a second agent in solo auto-switches to multi (main agent becomes CEO); switching preserves all balances/history, dormant agents restore on return to multi.
- Mode-aware brief/standings/announcements/markdown/history/PR comment/demo (`apr demo --mode solo|multi|auto`). Library: `MODES`, `SOLO_TITLES`, `SOLO_RULES`, `normalizeMode`, `detectMode`, `modeOf`, `setMode`, `mainAgentName`, `rulesFor`; `emptyScorecard(project, director, {mode, agent, agents})`.
- docs/MODES.md detailed both workflows; README/templates/docs updated.

## 0.3.0

- Friction removed: Director only says impressed/displeased; CEO maintains points. `apr verdict impressed|displeased <agent[,agent]> <reason>` auto-allocates with printed reasoning (base 1, strong 2, exceptional/multiple 3/2, own-mistake fix 0), `--dry-run` suggest, `--points N` override. Library `suggestAllocation`, `applyVerdict`.
- One-command install: `apr init --all` and `apr install all` — Muse, Claude Code, Antigravity/Gemini, Cursor, generic AGENTS.md, GitHub Action; idempotent, merges existing hook JSON.
- Auto-brief hooks: Claude Code SessionStart/UserPromptSubmit, Cursor sessionStart/beforeSubmitPrompt, generic `.agent-penalty-reward/brief.sh`.
- GitHub Action template + `apr pr-comment` create/update single PR scorecard comment; `--print` preview. Library `prCommentBody`.
- `apr demo` full demo story in-memory; docs/AUTOMATION.md + docs/DEMO.md; templates updated.

## 0.1.0

First release.

- Public penalty/reward scorecard for multi-agent AI work: shame intentional, one reward cancels one penalty, rewards only when the Director is impressed, conductor included.
- CLI (`apr` / `agent-penalty-reward`): `init`, `standings`, `penalty`, `reward`, `brief`, `history`, `install`, `--help`, `--version`.
- State in your repo: `.agent-scorecard.json` + generated `AGENT-SCORECARD.md`. Zero dependencies, Node >= 18.
- Installers: Muse skill, Claude Code (`CLAUDE.md`), Antigravity/Gemini (`GEMINI.md` + `AGENTS.md`), Cursor (`.cursor/rules/`), generic `AGENTS.md`. Idempotent.
- Library API: `emptyScorecard`, `load`, `save`, `ensureAgent`, `addPenalty`, `addReward`, `net`, `standings`, `toMarkdown`, `brief`, `history`.

## 0.2.0

- Director role: Director above CEO, never promoted/demoted, sole goal impress the Director; CEO allocates points by attribution. `apr director <name>`, `setDirector`/`directorName`. — the harsh edition

- Shame, never demotivation: every announcement/brief carries a numbered comeback path (exact promotions to zero and to the top, next earnable promotion), comeback work assigned bottom first, hopeless language removed. Library: `comeback`, `comebackText`.

- Points are money: salary credits, balance, and public debt. Reward = promotion + raise; penalty = demotion + pay cut.
- Rank ladder Partner → Termination Review; CEO ladder CEO → Acting CEO, Termination Review. Main agent is the CEO and is demotable like everyone.
- Company announcements printed on every penalty/reward: reason, salary docked/raise banked, balance and title before → after, worst-first standings, bottom-of-company shame line, path back.
- Multi-point verdicts: `apr penalty <agent> [points] <reason>`.
- New `apr ceo <name>` command; default roster ends with CEO; v0.1.0 Conductor migrates to CEO role.
- Detailed README, docs/ rulebook (rules, ranks/salary, announcements, attribution), and detailed per-tool templates.
- Library: `setCeo`, `rankFor`, `balance`, `standingsText`, `bottomLine`, `announcement`, `RANKS`, `CEO_TITLES`; standings carry title/debt; history carries balance/title.

# Changelog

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

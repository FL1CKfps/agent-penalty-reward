# Changelog

## 0.1.0

First release.

- Public penalty/reward scorecard for multi-agent AI work: shame intentional, one reward cancels one penalty, rewards only when the human is impressed, conductor included.
- CLI (`apr` / `agent-penalty-reward`): `init`, `standings`, `penalty`, `reward`, `brief`, `history`, `install`, `--help`, `--version`.
- State in your repo: `.agent-scorecard.json` + generated `AGENT-SCORECARD.md`. Zero dependencies, Node >= 18.
- Installers: Muse skill, Claude Code (`CLAUDE.md`), Antigravity/Gemini (`GEMINI.md` + `AGENTS.md`), Cursor (`.cursor/rules/`), generic `AGENTS.md`. Idempotent.
- Library API: `emptyScorecard`, `load`, `save`, `ensureAgent`, `addPenalty`, `addReward`, `net`, `standings`, `toMarkdown`, `brief`, `history`.

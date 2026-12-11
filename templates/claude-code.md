# Agent penalty/reward social system

Use on all multi-agent work. Social system, like training: public standings, shame intentional, rewards earned back.

- Public scorecard in AGENT-SCORECARD.md, every agent reads it before starting, sees all penalties/rewards.
- One reward cancels one penalty. Rewards only when the human is impressed. Never self-award.
- Conductor/main agent included, no exemption.
- Penalty changes next brief, discretion, consequences. Persists until reward cancels it.
- Attribution by actual responsibility: proposed / approved / built / relayed. Faithful execution of a bad plan is not the builder's penalty. Scope check first.
- Include standings in every agent brief (`npx agent-penalty-reward brief <agent>`), agent acknowledges standing in its log note.
- Update after each verdict: `npx agent-penalty-reward penalty|reward <agent> <reason>`.

Claude Code: include standings in every subagent prompt (Task tool) and in CLAUDE.md context; subagents acknowledge standing in their final report.

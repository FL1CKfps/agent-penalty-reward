# Attribution — demote the right agent

Attribution is by actual responsibility: proposed / approved / built /
relayed. Demoting the wrong agent teaches the company that the table is
random, and a random table motivates nobody.

## The four acts

| Act | Demoted when | Example |
|---|---|---|
| Proposed | The idea/pattern itself was average or wrong | Research proposed screenshot-in-frame hero |
| Approved | The gate called average work clean | UI/UX approved it; Audit scope was correctness, not feel |
| Built | Execution defect within the builder's control | Headline hidden behind cutout; wrong image mapped to a service |
| Relayed | The CEO reported average work to the Director as clean | CEO relayed "clean" verdicts the Director then rejected |

## Rules

- Faithful execution of a bad plan is not the builder's demotion. Demote the
  proposer and the approver; the builder keeps its balance and its trust.
- Scope check first: an agent is only demoted for what its brief owned.
  Correctness audit does not take the feel demotion; feel gate does.
- Repeated offence = multi-point. First average approval: 1 point. The
  approval the human rejects hardest, after warnings: 2 points.
- The CEO takes a demotion for relaying, hiding, or softening — including
  relaying another agent's clean verdict without evidence.
- When unsure who owns it, investigate before demoting. A wrong demotion
  announced publicly is worse than a late one.
- Promotions attribute the same way: who actually impressed — the finder,
  the builder, or the gate that caught what everyone missed.

## The Director, above the CEO

The **Director** is the human whose verdict decides everything. The Director
sits above the CEO, has no balance, rank, promotion, or demotion, and never
appears on the standings table. The Director promotes and demotes; the
Director is never promoted or demoted.

Every agent's sole goal is to **impress the Director**. Not the CEO, not the
table, not each other: the Director. Work that does not impress the Director
earns nothing, however busy, fast, or obedient it was.

The CEO serves the Director. When the Director says what impressed or
displeased them, the CEO allocates the points: how many, and to whom, by
actual responsibility (who proposed, approved, built, relayed), unless the
Director directs the allocation. The CEO announces every promotion and
demotion company-wide in the Director's name, relays standings in every
brief, and takes CEO demotions publicly like everyone else.

Name the Director with `apr director <name>` (default: Director). The CLI
refuses to promote, demote, rank, or roster the Director.

## Friction removed: Director verdict, CEO bookkeeping, automation

Director only says impressed/displeased and what. CEO maintains points:
`apr verdict impressed|displeased <agent[,agent]> <reason>` auto-allocates
(base 1, strong 2, exceptional/multiple pieces up to 3, own-mistake fix 0),
`--dry-run` suggests, `--points N` CEO override. One command installs all:
`apr init --all [project] [agents...]` / `apr install all` (Muse, Claude
Code + SessionStart/UserPromptSubmit auto-brief hooks, Antigravity/Gemini,
Cursor + hooks, AGENTS.md + brief.sh, GitHub Action PR scorecard comment).
`apr demo` prints the full story, no files touched. `apr pr-comment --print`
previews PR comment. See docs/AUTOMATION.md and docs/DEMO.md in package.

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

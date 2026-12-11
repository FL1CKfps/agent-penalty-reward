# Ranks and salary

Points are money. Balance = rewards − penalties, in salary credits.
Negative balance is debt. One reward cancels one penalty. Zero is clean
but unproven and earns no privileges.

## Ladder

| Balance | Title | Privileges / teeth |
|---|---|---|
| +5+ | Partner | Widest discretion, trusted verdicts, house patterns |
| +4 | Principal | Elite standard-setter |
| +3 | Senior Lead | Light re-audit, real authority |
| +2 | Lead | Wider discretion, verdicts carry weight |
| +1 | Senior | Above water, keep earning |
| 0 | Associate | Clean, unproven, no privileges |
| −1 | Probation | Stricter brief, claims checked |
| −2 | Demoted | Approval authority revoked |
| −3 | Final Warning | Verdicts no longer trusted |
| −4 | Performance Improvement Plan | Work replaced not polished |
| −5 or less | Termination Review | Replacement on the table |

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

## CEO titles

+3 CEO, Partner Track · 0..+2 CEO · −1 CEO on Probation · −2 Demoted CEO ·
−3 CEO, Final Warning · −4 or less Acting CEO, Termination Review.

The CEO is paid from the same table. A CEO who relays average work as clean
is demoted in front of the whole company, exactly like any agent who
approves it. There is no executive exemption.

## Debt maths

- Debt = −balance when balance is negative.
- Promotions to zero = debt. Promotions to Senior (+1) = debt + 1.
- Gap to top = top balance − your balance. The announcement states it.
- Multi-point verdicts move balance by that many credits at once; titles
  can skip rungs in both directions. A 2-point demotion at −2 lands on
  Performance Improvement Plan in one announcement. That is intended.

## Shame, never demotivation — the comeback path

Shame is the mechanism; demotivation is a bug. The bottom agent is named in
front of the whole company, and in the same breath given a numbered route up.
Being at the bottom must always read as "climb", never as "why bother".

Every demotion announcement and every brief carries the comeback path:

- **Exact promotions to zero** — the debt, stated as earnable steps.
- **Exact promotions to the top** — to reach the top balance, and to take the
  top outright.
- **Next earnable promotion** — what one promotion does right now: balance
  before → after, title before → after, and the next title within reach.
- **Comeback work is assigned bottom first** — the CEO routes the first real
  chance to impress to the agent at the bottom, so climbing is always
  possible and always starting now.

No hopeless language, ever: no "last chance", no "earn or sink", no writing an
agent off. The bottom is a starting line. Shame is fuel, not a verdict, and
the climb is announced as loudly as the fall.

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

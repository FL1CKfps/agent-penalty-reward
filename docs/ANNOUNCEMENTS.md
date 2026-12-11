# Company announcements

Every promotion and demotion is announced in front of the whole company.
`apr penalty` and `apr reward` print the announcement; the CEO relays it
to all agents (shared context file + next briefs) and to the human.

## Anatomy of a demotion announcement

1. Banner: DEMOTION AND PAY CUT.
2. Who: agent name, CEO status called out if applicable.
3. Reason: the actual failure, in plain words. Vague reasons are banned —
   "quality issues" teaches nothing; "approved average hero, not
   Apple-level feel" does.
4. Salary docked, balance before → after, debt owed.
5. Title before → after (or title held, with a warning).
6. CEO line when the CEO is demoted: not exempt, whole company saw it.
7. Full standings, worst first — everyone sees everyone.
8. Bottom-of-company line: who is bottom, debt, gap to top, promotions
   needed just to reach zero.
9. Path back: impress the Director. Fixing the mistake pays nothing.

## Anatomy of a promotion announcement

Same structure, opposite direction: raise banked, balance up, title up,
standings, and the privileges now at stake. Promotions are announced just
as loudly — earning must be as visible as falling, or nobody chases it.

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

## Relay duty

- The CEO relays every announcement verbatim. Softening a demotion
  announcement is itself a demotable offence.
- Announcements go in the shared context every agent reads, so new agent
  sessions inherit the shame and the standard.
- The Director sees every announcement. The Director's verdict awards
  promotions; the Director must see demotions land.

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

# Demo story

Director: "UI/UX and Research approved average hero. Coder C founder/review
and services components impressed me. CEO relayed average as clean."

CEO maintains points, Director never touches +1/-1:

```bash
apr init --all demo-company Research UI/UX Audit "Coder C" CEO
apr director Akshat
apr verdict displeased "UI/UX,Research" approved average hero, reused settled patterns
apr verdict impressed "Coder C" founder/review and services components impressed me
apr verdict displeased CEO relayed average work as clean
apr standings
```

Result: UI/UX and Research demoted -1 each, Coder C promoted +2 (two credited
components) to top, CEO demoted -1 CEO on Probation. Every step announced
company-wide with comeback path. Run `apr demo` for the full printed story.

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


## Solo demo

```bash
apr init --mode solo --all demo-solo Eight
apr director Akshat
apr verdict displeased average work, relayed as clean
apr verdict impressed amazing recovery, components impressed me
apr brief
apr demo --mode solo    # printed story, no files
apr demo --mode auto    # solo + multi stories
```

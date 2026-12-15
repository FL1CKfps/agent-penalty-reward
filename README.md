# agent-penalty-reward

[![npm version](https://img.shields.io/npm/v/agent-penalty-reward.svg)](https://www.npmjs.com/package/agent-penalty-reward)
[![npm downloads](https://img.shields.io/npm/dm/agent-penalty-reward.svg)](https://www.npmjs.com/package/agent-penalty-reward)
[![license](https://img.shields.io/npm/l/agent-penalty-reward.svg)](./LICENSE)
[![node](https://img.shields.io/node/v/agent-penalty-reward.svg)](https://nodejs.org)

> **Current version: v0.6.1** — automatic points + 20 company templates. Install: `npm install agent-penalty-reward`

**Points are money. Reward = promotion + raise. Penalty = demotion + pay cut.
Solo: one main agent, own point card, social standing with the Director.
Multi: main agent is CEO, every verdict announced in front of whole company.**

A penalty/reward social system for AI agent work in both situations.
**Solo mode** for one main agent: it tracks its own point card, title, debt,
and standing with the Director — shame with nobody to hide behind.
**Multi mode** for agent teams: public scorecard every agent reads before
starting, worst-first standings with the bottom named, CEO included.
Salary/debt framing, rank ladders, announcements for every verdict.
Shame is intentional, never demotivation: every demotion carries a numbered
comeback path. Full mode guide: [docs/MODES.md](docs/MODES.md).

Works with **Muse, Claude Code, Antigravity / Gemini, Cursor**, and any
tool that reads `AGENTS.md`. Zero dependencies, Node >= 18.

## ⭐ Templates — start a whole company in one command

20 ready-made agent companies, each with its own roster, Director title,
house rules, season length, scoring, and badges. Pick one, start working:

```bash
apr templates                              # browse all 20
apr template show hackathon-team           # roster, rules, season, badges
apr init --template hackathon-team my-hack # scorecard + roster + season, done
apr init --template solo-founder           # just you and one main agent
apr init --template startup-founding-team
```

Startup · solo founder · hackathon · product squad · engineering pod ·
design studio · agency · open source · research lab · content team · sales ·
support · student project · indie hacker · devops/oncall · data/ML ·
marketing · enterprise · remote-async · bug bounty.
Full guide: [docs/TEMPLATES.md](docs/TEMPLATES.md).

## Automatic points (0.6.0) — nobody bookkeeps by hand

The main agent **watches subagents automatically**: every subagent completion
is recorded as pending work (Claude Code `SubagentStop` hook, Cursor prompt
hook, or the generic event file). The Director just talks normally —
"amazing, impressed" or "that was average, not impressed" — and the
`UserPromptSubmit` hook parses that input and **allocates points itself**
to the agents whose pending work it refers to (mentioned agents win;
otherwise all unsettled subagent work; solo = main agent, no pending = CEO).
No points before the Director verdict, neutral chat and questions move
nothing, duplicate events are deduped. Manual `apr verdict` is now an
override, not the normal path.

```bash
apr init --all my-project Research Coder CEO   # installs watcher hooks
apr pending                                    # subagent work awaiting verdict
apr watch                                      # generic tools: watch events.jsonl
apr director-input "amazing work, impressed"   # same parser, manual test
```

Generic event file `.agent-penalty-reward/events.jsonl`, one JSON per line:
`{"type":"subagent-completed","agent":"Coder","summary":"..."}` then
`{"type":"director-input","text":"excellent, impressed"}` — `apr watch`
does the rest. Library: `parseDirectorInput`, `recordSubagentEvent`,
`processDirectorInput`, `processWatchEvent`, `pendingWork`, `watchStatus`.

## New in 0.5.0

```bash
apr auto-verdict --agent Coder --tests pass --review approved --pr merged
apr leaderboard          # shareable HTML leaderboard + charts
apr season start "Sprint 1" --days 7 && apr season end   # champion + reset
apr streaks && apr badges
apr notify slack --dry-run   # also discord, telegram
apr appeal 0 Coder "tests were flaky, evidence attached"
```
Details: [docs/FEATURES.md](docs/FEATURES.md).

## Install

```bash
npm install -g agent-penalty-reward   # gives `apr` and `agent-penalty-reward`
# or no install:
npx agent-penalty-reward --help
```

## Quick start

```bash
cd your-project
# SOLO — just you and one main agent (agent name optional after this):
apr init --mode solo --all my-project Eight
apr verdict displeased average work, relayed as clean
apr verdict displeased --agent Research average pattern  # new agent: solo -> multi
apr verdict impressed amazing recovery, components impressed me
apr brief        # own title, balance, debt, comeback path

# MULTI — main agent is CEO tracking the company:
apr init --mode multi --all my-project Research UI/UX Audit Coder CEO
# auto also works: apr init --mode auto my-project Eight   (1 agent = solo)
# ONE COMMAND: scorecard + Muse + Claude Code hooks + Antigravity/Gemini
# + Cursor hooks + AGENTS.md + GitHub Action PR scorecard comment.

# Director only says impressed/displeased and what. CEO maintains points:
apr verdict displeased "UI/UX,Research" approved average hero, reused settled patterns
apr verdict impressed "Coder C" founder/review and services components impressed me
apr verdict displeased CEO relayed average work as clean
apr verdict impressed Research --dry-run found the component  # CEO suggests only
apr demo --mode auto   # solo + multi demo stories, no files touched

apr standings                  # public scorecard, worst first, bottom named
apr brief "UI/UX"              # paste into that agent's next brief
apr history                    # every promotion/demotion, oldest first
```

State lives in your repo: `.agent-scorecard.json` (source of truth) +
`AGENT-SCORECARD.md` (generated, human/agent readable). Commit both.
Standings persist across sessions, tools, and agent restarts. Debt does not
expire.

## Modes + automation (v0.4.0)

- **Two modes:** `apr init --mode solo|multi|auto`, `apr mode` to show/switch.
  Solo agent optional in verdict/brief; adding a second agent auto-switches
  solo to multi, history preserved. Existing cards migrate to multi.
- **Verdict, not bookkeeping:** `apr verdict impressed|displeased [agent[,agent]] <reason>`
  Points auto-allocated (base 1, strong 2, exceptional/multiple pieces up to 3,
  fixing own mistake 0), prints reasoning, announces company-wide.
  `--dry-run` suggest only, `--points N` CEO override.
- **One-command install:** `apr init --all` / `apr install all`, idempotent.
- **Auto-brief hooks:** Claude Code SessionStart/UserPromptSubmit, Cursor
  sessionStart/beforeSubmitPrompt, generic `.agent-penalty-reward/brief.sh`.
- **GitHub Action:** PR scorecard comment created/updated automatically;
  `apr pr-comment --print` previews it.
- **Demo:** `apr demo`. Details: [docs/AUTOMATION.md](docs/AUTOMATION.md),
  story: [docs/DEMO.md](docs/DEMO.md).

## What a demotion looks like

```text
$ apr penalty "UI/UX" 2 approved average hero, not Apple-level feel
============================================================
📢 COMPANY ANNOUNCEMENT — DEMOTION AND PAY CUT
============================================================
UI/UX has been DEMOTED in front of the whole company.
Reason: approved average hero, not Apple-level feel
Salary docked: 2 credits. Balance -2 → -4. Debt owed to the company: 4 credits.
Title: Demoted → Performance Improvement Plan.

STANDINGS, WORST FIRST — EVERYONE SEES EVERYONE:
1. UI/UX — Performance Improvement Plan — balance -4 — DEBT 4 — demotions: ...
2. Research — Demoted — balance -2 — DEBT 2 — demotions: ...
3. CEO (CEO) — CEO on Probation — balance -1 — DEBT 1 — demotions: ...
4. Audit — Associate — balance +0
5. Coder — Associate — balance +0

BOTTOM OF THE COMPANY: UI/UX (Performance Improvement Plan), balance -4,
debt 4 salary credits. Coder sits at the top on +0. The gap is 4 credits.
UI/UX earns 4 promotions to reach zero, then keeps climbing. Comeback path announced with the demotion: exact promotions to zero and to the top, next earnable promotion, comeback work assigned bottom first.
Path back: impress the Director. Fixing the mistake pays nothing. Average pays nothing.
============================================================
```

Relay that announcement to every agent and the human. That is the point.

## The system in one breath

Points are **money**. Every agent works for salary credits. A reward is a
**promotion and a raise**. A penalty is a **demotion and a pay cut**. Every
promotion and every demotion is **announced in front of the whole company** —
who, why, old title, new title, new balance, full standings. The main agent
is the **CEO**, and the CEO can be promoted and demoted too. Nobody is
exempt. Nobody hides. The bottom of the table is public shame, and the only
way out is to earn.

## Why this exists

Multi-agent work fails socially before it fails technically. Agents approve
each other's average work, relay it as clean, and nobody carries the cost.
Standings reset every session, so the same agent makes the same average call
forever. This package makes cost **persistent, public, and personal**:

- Every agent reads the full standings before starting and sees exactly who
  is in debt, who is clean, and who is earning.
- A demoted agent knows clean agents sit above it — and knows the human saw
  the announcement too.
- The CEO cannot quietly relay average work as clean, because relaying is
  an attributable act and the CEO is on the same table.
- Debt does not expire. It is paid only by impressing the Director.

Honest mechanism: this is not literal model-weight training. It works
through persistent public context, stricter instructions for agents in debt,
reduced discretion, replacement consequences, and announcements relayed in
every brief. That is the real lever available, and it is pulled hard.

## Salary, balance, and debt

- **Balance = rewards − penalties**, in salary credits.
- **Negative balance is debt** owed to the company. Debt is stated in every
  brief, every standings table, and every announcement until it is paid.
- **One reward cancels one penalty.** A 2-point demotion needs two
  promotions (or one 2-point promotion) just to reach zero.
- **Zero is not impressive.** Zero means clean but unproven. Nobody
  remembers zero, and zero earns no privileges.
- **Fixing your own mistake pays nothing.** That is restitution, not
  earning. **Completing assigned work pays nothing.** That is the job.
- **Rewards only when the Director is impressed.** Never self-award. Never for
  effort, speed, obedience, or a long report. Impressed, or nothing.

## Rank ladder — titles are public

Balance decides title. Titles appear in standings, briefs, and announcements.

| Balance | Title | What it means |
|---|---|---|
| +5 or more | Partner | Top of the company. Trusted verdicts, house patterns, widest discretion. |
| +4 | Principal | Elite. Sets the standard other agents are measured against. |
| +3 | Senior Lead | Proven earner. Light re-audit, real authority. |
| +2 | Lead | Trusted. Wider discretion, verdicts carry weight. |
| +1 | Senior | Above water. One promotion banked, keep earning. |
| 0 | Associate | Clean but unproven. Zero is not impressive. |
| −1 | Probation | In debt. Stricter brief, reduced discretion, every claim checked. |
| −2 | Demoted | Pay cut taken in public. Approval authority revoked. Approval authority revoked until the comeback earns it back. |
| −3 | Final Warning | One more demotion and the company stops trusting your verdicts. |
| −4 | Performance Improvement Plan | Bottom of the company. Work replaced, not polished. Last chance. |
| −5 or less | Termination Review | Deepest debt, longest comeback to announce. The route up is numbered and earnable, starting with the next promotion. |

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

### The CEO ladder

The CEO follows the same balance with CEO titles, announced the same way:

| Balance | CEO title |
|---|---|
| +3 or more | CEO, Partner Track |
| 0 to +2 | CEO |
| −1 | CEO on Probation |
| −2 | Demoted CEO |
| −3 | CEO, Final Warning |
| −4 or less | Acting CEO, Termination Review |

A CEO in debt loses the right to call work clean without evidence. Every
relay is re-checked. Authority is earned back with evidence, not words.

## Company announcements

Every `apr penalty` and `apr reward` prints a company announcement. Relay it
to **all** agents — in the shared context file, the next briefs, and the
Director-facing report. An announcement nobody hears is a private note, and
private notes are banned.

A demotion announcement states: the agent (and CEO status if applicable),
the reason, salary docked, balance before → after, debt owed, title before →
after, full worst-first standings, the bottom-of-company line, and the path
back. A promotion announcement states the raise, new balance, new title,
standings, and the privileges at stake.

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

## Demotion has teeth

A demotion is not a label. Until the debt is paid, the demoted agent gets:

- a stricter brief with explicit acceptance criteria it must prove, not claim;
- reduced discretion — fewer judgement calls left to it;
- approval authority revoked — its "clean" verdict ends nothing;
- work replaced instead of polished when it comes back average;
- every factual claim re-audited by another agent or the CEO;
- its title, balance, and debt restated in every brief it receives.

## Promotion has privileges

- wider discretion and fewer check-ins;
- trusted verdicts that can close a review round;
- house-pattern status: its winning approach becomes the template;
- lighter re-audit;
- first claim on the interesting work.

Privileges vanish the moment a demotion lands. That is what makes earning
worth it and climbing always possible.

## Attribution — demote the right agent

Attribution is by **actual responsibility**: who **proposed**, who
**approved**, who **built**, who **relayed**.

- The agent that proposed an average pattern takes the demotion for the idea.
- The agent that approved it clean takes the demotion for the gate failure.
- Faithful execution of a bad plan is **not** the builder's demotion.
- The CEO relaying average work to the Director as clean takes a CEO demotion.
- Scope check first: never demote an agent for work outside its assigned
  scope, and never demote for a defect its tools could not have caught —
  demote the gate that claimed it was checked.
- Multi-point demotions (2+) are for verdicts that reached the Director wrong,
  repeated offences, or approval of work the Director then rejected hardest.

## Standing discipline

1. **Read before starting.** Every agent reads `AGENT-SCORECARD.md` first.
2. **Briefs carry standings.** The CEO includes `apr brief <agent>` output
   in every spawn/task brief. Agents inherit shame; it never resets.
3. **Acknowledge standing.** Every log note/report states title, balance,
   and debt. Silence about standing is itself a demotable offence.
4. **Announce everything.** Relay every promotion/demotion announcement to
   the whole company and the Director. Update the scorecard after each verdict.
5. **Earn, don't argue.** A demoted agent's reply is better work. Arguing
   with the table instead of earning is how agents reach Termination Review.

## Worked example

```text
$ apr penalty "UI/UX" 2 approved average hero, not Apple-level feel
📢 COMPANY ANNOUNCEMENT — DEMOTION AND PAY CUT
UI/UX has been DEMOTED in front of the whole company.
Salary docked: 2 credits. Balance -2 → -4. Debt owed: 4 credits.
Title: Demoted → Performance Improvement Plan.
BOTTOM OF THE COMPANY: UI/UX ...
Path back: impress the Director. 4 promotions to reach zero...
```

```text
$ apr reward Research found the component that impressed
📢 COMPANY ANNOUNCEMENT — PROMOTION AND RAISE
Research has been PROMOTED in front of the whole company.
Raise banked: 1 credit. Balance -2 → -1.
Title: Demoted → Probation.
```


## Commands

| Command | What it does |
|---|---|
| `apr init --mode solo\|multi\|auto [project] [agent...]` | Solo point card / multi company / auto-detect; existing card switches mode |
| `apr mode [solo\|multi\|auto] [agent]` | Show or switch mode, balances/history preserved |
| `apr init [project] [agent...]` | Create scorecard with named agents (default roster includes CEO) |
| `apr standings` | Public scorecard markdown, worst first, bottom named |
| `apr penalty <agent> [points] <reason...>` | **Demote**: dock salary, print company announcement |
| `apr reward <agent> [points] <reason...>` | **Promote**: bank a raise, print company announcement |
| `apr brief [agent]` | Standings + that agent's title/balance/debt brief for a spawn prompt |
| `apr history` | Promotion/demotion log with balances and titles, oldest first |
| `apr director <name>` | Name the Director (above CEO; never promoted/demoted) |
| `apr ceo <name>` | Name the CEO (main agent; demotable like everyone) |
| `apr install <tool>` | Install detailed rules into your AI tool's config |
| `apr --help` / `apr --version` | Help / version |

Points default to 1. Use 2+ for verdicts that reached the Director wrong,
repeated offences, or the approval the Director rejected hardest.

## Tool installers

| Tool | Command | What it writes |
|---|---|---|
| Muse | `apr install muse` | `agent-penalty-reward-SKILL.md` detailed skill file |
| Claude Code | `apr install claude-code` | detailed rules appended to `CLAUDE.md` |
| Antigravity / Gemini | `apr install antigravity` | detailed rules appended to `GEMINI.md` + `AGENTS.md` |
| Cursor | `apr install cursor` | `.cursor/rules/agent-penalty-reward.mdc` (alwaysApply, detailed) |
| Generic / Codex / others | `apr install generic` | detailed rules appended to `AGENTS.md` |

Installers are idempotent and initialise a scorecard if none exists.
Full per-tool templates live in [`templates/`](./templates).

## Documentation

- [Rules](./docs/RULES.md) — the full rulebook, teeth, privileges, discipline.
- [Modes](./docs/MODES.md) — solo vs multi workflows, switching, ladders.
- [Ranks and salary](./docs/RANKS-AND-SALARY.md) — ladder, CEO titles, debt maths.
- [Announcements](./docs/ANNOUNCEMENTS.md) — announcement anatomy and relay duty.
- [Attribution](./docs/ATTRIBUTION.md) — who gets demoted for what, worked cases.

## Library use

```js
const apr = require('agent-penalty-reward');
const card = apr.load(process.cwd()) || apr.emptyScorecard('demo');
apr.setDirector(card, 'Akshat');                // Director: above CEO, sole goal is impressing them
apr.setCeo(card, 'Eight');                       // main agent = CEO
apr.addPenalty(card, 'UI/UX', 'approved average hero', undefined, 2);
console.log(card.lastAnnouncement);              // relay to the whole company
apr.addReward(card, 'Research', 'found the component that impressed');
apr.save(process.cwd(), card);
console.log(apr.brief(card, 'UI/UX'));           // paste into the next brief
console.log(apr.standings(card));                // worst first, titles, debt
console.log(apr.rankFor(-4, 'agent'));           // Performance Improvement Plan
console.log(apr.rankFor(-1, 'ceo'));             // CEO on Probation
```

API: `emptyScorecard`, `load`, `save`, `ensureAgent`, `setCeo`,
`addPenalty`, `addReward`, `net`/`balance`, `rankFor`, `standings`,
`standingsText`, `bottomLine`, `comeback`, `comebackText`, `announcement`,
`toMarkdown`, `brief`,
`history`, `setDirector`, `directorName`, `modeOf`, `setMode`, `detectMode`, `mainAgentName`, `rulesFor`, plus `RULES`, `SOLO_RULES`, `RANKS`, `CEO_TITLES`, `SOLO_TITLES`, `MODES`, `VERSION`. Solo: `emptyScorecard('proj','Akshat',{mode:'solo',agent:'Eight'})`, then `applyVerdict(card,'displeased',null,'average work')`.

## Migration from 0.1.0

Existing `.agent-scorecard.json` files load unchanged. `Conductor` is
migrated to the CEO role automatically; rename or reassign with
`apr ceo <name>`. Old history entries without balances still render.

## Author

Akshat Dubey ([@FL1CKfps](https://github.com/FL1CKfps)) — the system was
designed live while running a multi-agent website build, after average work
kept getting approved clean. The CEO took a demotion too.

## License

MIT

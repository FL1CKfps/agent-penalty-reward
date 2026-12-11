# Modes — solo and multi-agent

One system, two situations. The Director verdict is identical in both:
**impressed** or **displeased**, and what. Nobody manually does +1 / -1
bookkeeping. What changes is who carries the points and who sees the shame.

|  | Solo mode | Multi mode |
|---|---|---|
| Situation | One main agent talking to the Director | Main agent spawning/coordinating other agents |
| Main agent role | Main Agent, own point card | CEO, tracks every agent |
| Scorecard | One point card, social standing title | Whole company table, worst first |
| Announcement | Director verdict, in front of the Director | Company announcement, in front of everyone |
| Shame | Title + debt stated in every report; nobody to hide behind | Bottom named publicly; comeback work bottom first |
| Verdict syntax | Agent optional | Agent(s) required for attribution |
| Brief | `apr brief` | `apr brief <agent>` |

## Solo mode workflow

Use when there is just one agent. It keeps track of its own point card and
its social standing with the Director. If it is not performing, the title
says so in every brief and report until it earns its way back.

```bash
apr init --mode solo --all my-project Eight
apr director Akshat

# Director: "that was average" / "that impressed me" — agent name optional:
apr verdict displeased average work, relayed as clean
apr verdict displeased --agent Research average pattern  # new agent: solo -> multi
apr verdict impressed amazing recovery, components impressed me
apr verdict displeased --dry-run weak answer   # suggest only
apr penalty 2 very bad answer                  # exact bookkeeping, agent optional
apr brief                                      # own title, balance, debt, comeback
apr standings                                  # solo point card
apr history
```

Solo ladder (social standing):

| Balance | Title |
|---|---|
| +3 or more | Trusted Right Hand |
| +1 to +2 | Main Agent, Good Standing |
| 0 | Main Agent |
| -1 | Main Agent on Probation |
| -2 | Demoted Main Agent |
| -3 | Main Agent, Final Warning |
| -4 or less | Main Agent, Termination Review |

Rules that make solo work:

- The main agent bookkeeps every Director verdict honestly on its own card.
  Softening, delaying, or hiding a demotion is itself demotable.
- Title, balance, and debt are stated in every report while in debt.
- Demotion teeth: stricter self-checks, reduced discretion, evidence before
  claims, no calling work clean without proof.
- Promotion privileges: wider discretion, trusted verdicts — lost on demotion.
- Shame is fuel, never demotivation: every demotion announces exact
  promotions to zero, next title, and next earnable promotion.
- Fixing its own mistake pays nothing. Assigned work pays nothing.
  Only impressing the Director pays.

## Multi mode workflow

Use when the main agent coordinates other agents. The main agent is CEO:
briefs, relays, allocates points by actual responsibility from the Director
verdict, announces every promotion/demotion in front of the whole company,
and takes CEO demotions publicly like everyone else.

```bash
apr init --mode multi --all my-project Research UI/UX Audit Coder CEO
apr director Akshat
apr verdict displeased "UI/UX,Research" approved average hero
apr verdict impressed "Coder C" founder/review and services components impressed me
apr verdict displeased CEO relayed average work as clean
apr brief "UI/UX"     # paste into that agent's next brief
apr standings         # worst first, bottom named, comeback paths
```

Attribution is by actual responsibility: proposed / approved / built /
relayed. Faithful execution of a bad plan is not the builder's demotion.
Comeback work is assigned bottom first so the bottom agent always has a
real, earnable route up. See [ATTRIBUTION.md](./ATTRIBUTION.md).

## Auto mode and switching — no friction

```bash
apr init --mode auto my-project Eight                 # 1 agent -> solo
apr init --mode auto my-project Research Coder CEO    # 2+ agents -> multi
apr init --mode auto my-project                       # no agents -> solo Main Agent
apr mode                                              # show current mode + brief
apr mode solo Eight                                   # switch, history preserved
apr mode multi                                        # main agent becomes CEO
apr mode auto                                         # detect from roster size
```

- Existing scorecards from before modes migrate to **multi** by default.
  Nothing is reset; run `apr mode solo <name>` if you are actually solo.
- Adding a second agent in solo mode (verdict/penalty/reward naming another
  agent, or library `ensureAgent`) switches to multi automatically. The
  main agent becomes CEO. Balances and history are preserved.
- Switching multi -> solo keeps other agents' balances/history dormant in
  the scorecard; switching back to multi restores the full table.
- `apr install <tool>` with no scorecard creates a solo Main Agent card
  (the common single-agent start); pass `--mode multi` for a company roster.
- Hooks, GitHub Action PR comment, standings, brief, announcements, and
  history are all mode-aware. Same files, same commands, both situations.

## Library

```js
const apr = require('agent-penalty-reward');
const solo = apr.emptyScorecard('proj', 'Akshat', { mode: 'solo', agent: 'Eight' });
apr.applyVerdict(solo, 'displeased', null, 'average work'); // agent optional solo
console.log(solo.lastAnnouncement);                          // solo demotion
console.log(apr.brief(solo));                                // own point card brief
apr.setMode(solo, 'multi');                                  // Eight becomes CEO
apr.ensureAgent(solo, 'Research');                           // company grows
console.log(apr.modeOf(solo), apr.mainAgentName(solo), apr.detectMode(['a']));
```

Exports: `MODES`, `SOLO_TITLES`, `SOLO_RULES`, `normalizeMode`, `detectMode`,
`modeOf`, `setMode`, `mainAgentName`, `rulesFor`.

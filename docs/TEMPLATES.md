# Templates — start as a company, not a blank scorecard

Templates are the fastest way into agent-penalty-reward. Instead of inventing
agent names, a season length, and house rules from a blank page, you pick the
company you already are — a hackathon team, a design studio, an on-call
rotation, a solo founder with one agent and nowhere to hide — and the
scorecard arrives staffed, ruled, and ready for its first verdict.

Every template defines the whole shape of the game:

- **Who the agents are** — names, roles (`ceo`, `solo`, or `agent`), and what
  each one is actually responsible for.
- **What the human is called** — the Director title for that world
  (`Team Captain-Director`, `Creative Director`, `Hunt Director`, …). The
  Director is always above the CEO, never promoted or demoted, and is the
  only person whose "impressed" pays.
- **How long a season runs** — 2 days for a hackathon, 14 for an on-call
  rotation, 90 for a startup quarter.
- **What a verdict is worth** — signed salary credits for `impressed`,
  `displeased`, and the rare `exceptional`. Where failure is expensive
  (on-call), demotions are heavier; where a breakthrough matters most
  (research, bug bounty, indie revenue), exceptional verdicts pay triple.
- **House rules** — 3–5 rules that make "impressed" mean something specific
  in that world, on top of the core rules. A hackathon team freezes its demo
  path at halfway. A research lab reports negative results. A sales squad
  never invents a claim.
- **Badges and best-for** — the honours worth chasing in that world, and who
  should pick the template.

There are **20 templates** across 11 categories: founding, competitions,
product, engineering, creative, business, community, research, education,
operations, and security.

## Quick start

Browse the catalogue:

```bash
apr templates
apr templates --category engineering
```

Look at one in full — agents, scoring, house rules, badges:

```bash
apr template show hackathon-team
```

Start a new scorecard from a template:

```bash
apr init --template hackathon-team
```

That creates the scorecard with the template's agents, mode, Director title,
season length, scoring, and house rules already in place. Rename the agents
to your real ones afterwards; the template names are starting roles, not
identities.

Apply a template to a scorecard you already have:

```bash
apr template apply hackathon-team
```

Applying adds any missing agents and adopts the template's mode, Director
title, season, scoring, and house rules. It never erases history, balances,
or standings — a team that changes shape keeps its record, debts included.
That is rather the point.

A typo is self-correcting: an unknown id fails with every available template
id listed, so you can see the right spelling instead of guessing.

## Which template should you pick?

| If you are… | Pick |
|---|---|
| A founder with a team of agents and a runway | `startup-founding-team` |
| One human, one main agent, total accountability | `solo-founder` |
| Sprinting toward a demo in 24–48 hours | `hackathon-team` |
| A cross-functional squad judged on a metric | `product-squad` |
| Coding agents where "done" must mean tested | `engineering-pod` |
| Designers judged in real context, not crops | `design-studio` |
| Delivering client work against scope and deadlines | `agency-client-work` |
| Maintaining an open-source project in public | `open-source-maintainers` |
| Running experiments that could prove you wrong | `research-lab` |
| Making videos, posts, or episodes on a calendar | `content-creator-team` |
| Selling, with pipeline honesty enforced | `sales-squad` |
| Answering customers and killing repeat tickets | `support-team` |
| Students learning with agents, not instead of learning | `student-project` |
| Building a small product toward first revenue | `indie-hacker` |
| Carrying a pager and a rollback plan | `devops-oncall` |
| Shipping models that must beat an honest baseline | `data-ml-team` |
| Buying growth and demanding payback | `marketing-growth` |
| A department inside a company that audits things | `enterprise-department` |
| Distributed across timezones, async by default | `remote-async-team` |
| Hunting bugs inside an authorised scope | `bug-bounty-hunters` |

Two templates are **solo mode** (`solo-founder`, `indie-hacker`): one main
agent, one point card, standing stated in every report. The other eighteen
are **multi mode**: a CEO agent allocates every Director verdict by actual
responsibility, and every promotion and demotion is announced in front of
the whole company.

## The catalogue

| Template | Category | Mode | Season | Agents | Scoring (+impressed / displeased / exceptional) | Tagline |
|---|---|---|---|---|---|---|
| `startup-founding-team` — Startup Founding Team | founding | multi | 90d | 5 | +1 / -1 / +3 | Five agents, one runway, no vanity metrics. |
| `solo-founder` — Solo Founder | founding | solo | 30d | 1 | +1 / -1 / +2 | One agent. One founder. Nowhere to hide. |
| `hackathon-team` — Hackathon Team | competitions | multi | 2d | 5 | +1 / -1 / +2 | 48 hours, one demo, zero scope creep. |
| `product-squad` — Product Squad | product | multi | 42d | 6 | +1 / -1 / +3 | Outcomes over output, every six-week season. |
| `engineering-pod` — Engineering Pod | engineering | multi | 28d | 5 | +1 / -1 / +2 | Red CI, no merge. Estimates vs actuals, in public. |
| `design-studio` — Design Studio | creative | multi | 30d | 5 | +1 / -1 / +2 | Critique with principles, work shown in context. |
| `agency-client-work` — Agency Client Work | business | multi | 30d | 5 | +1 / -1 / +2 | Scope creep gets priced. Deadlines get warned early. |
| `open-source-maintainers` — Open Source Maintainers | community | multi | 90d | 5 | +1 / -1 / +3 | Kind in public, rigorous in review, credit always. |
| `research-lab` — Research Lab | research | multi | 90d | 5 | +1 / -1 / +3 | Hypotheses first. Negative results reported, not buried. |
| `content-creator-team` — Content Creator Team | creative | multi | 30d | 5 | +1 / -1 / +3 | Hook in five seconds. Captions verified. Retention is truth. |
| `sales-squad` — Sales Squad | business | multi | 30d | 5 | +1 / -1 / +2 | Qualified pipeline, honest claims, follow-ups on time. |
| `support-team` — Support Team | business | multi | 28d | 5 | +1 / -1 / +2 | Empathy plus a next step, in the first reply. |
| `student-project` — Student Project | education | multi | 60d | 5 | +1 / -1 / +2 | Everyone can explain it. Nothing is built the last night. |
| `indie-hacker` — Indie Hacker | founding | solo | 30d | 1 | +1 / -1 / +3 | Ship weekly. Talk to users. MRR or it did not happen. |
| `devops-oncall` — DevOps On-Call | engineering | multi | 14d | 5 | +1 / -2 / +3 | Rollback first. Blameless postmortem, attributed verdict. |
| `data-ml-team` — Data & ML Team | engineering | multi | 42d | 5 | +1 / -1 / +3 | Baseline before model. Leakage checked. Slices reported. |
| `marketing-growth` — Marketing & Growth | business | multi | 30d | 5 | +1 / -1 / +2 | Hypothesis, metric, payback — or it is just spending. |
| `enterprise-department` — Enterprise Department | business | multi | 90d | 5 | +1 / -1 / +2 | Quarterly outcomes, audit trail, no rogue agents. |
| `remote-async-team` — Remote Async Team | operations | multi | 28d | 5 | +1 / -1 / +2 | Written decisions, clean handoffs, meetings earn their place. |
| `bug-bounty-hunters` — Bug Bounty Hunters | security | multi | 30d | 5 | +1 / -1 / +3 | In scope, minimal proof, reports that get paid. |

## Every template in detail

### Startup Founding Team (`startup-founding-team`)

*Five agents, one runway, no vanity metrics.* For a pre-seed or seed team using agents as the founding staff. The Director is the founder; the CEO allocates every verdict by who actually moved the company toward customers, revenue, or runway.

- **Category:** founding · **Mode:** multi · **Director title:** Founding Director · **Season:** 90 days
- **Scoring:** impressed +1, displeased -1, exceptional +3 salary credits
- **Best for:** Pre-seed and seed startups; Founders running agent teams; MVP builds against a runway clock
- **Badges:** First Paying Customer · Runway Extended · Pivot With Proof · Zero-to-One Ship · Killed a Darling

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns priorities, runway maths, and allocating every Director verdict by actual responsibility. |
| Research | agent | Customer interviews, market evidence, and disconfirming facts the team would rather not hear. |
| Product | agent | Scope, roadmap, and killing features that do not serve the next paying customer. |
| Engineering | agent | Shipping the smallest real product to real users, fast, without fake-done demos. |
| Growth | agent | Distribution experiments with a cost, a channel, and a number attached to each one. |

House rules:

1. Customer evidence beats internal opinion: no roadmap claim stands without a user, a quote, or a number behind it.
2. Shipping to one real user outranks a polished internal demo every single time.
3. Runway, burn, and revenue claims must show their arithmetic; a confident number with no maths is a demotion.
4. A pivot proposal must include the evidence against the current direction, not just enthusiasm for the new one.
5. Average work earns nothing. Only work the Founding Director calls impressive gets paid.

### Solo Founder (`solo-founder`)

*One agent. One founder. Nowhere to hide.* For the founder with a single main agent doing everything. No company table to hide in: the agent keeps its own point card, states its standing in every report, and earns trust only by impressing the Director.

- **Category:** founding · **Mode:** solo · **Director title:** Founder-Director · **Season:** 30 days
- **Scoring:** impressed +1, displeased -1, exceptional +2 salary credits
- **Best for:** Solo founders with one main agent; Bootstrapped one-person companies; Founders who want a standing, not a chatbot
- **Badges:** Trusted Right Hand · Shipped Solo · First Revenue · Comeback Complete

| Agent | Role | Focus |
|---|---|---|
| Main Agent | solo | Everything: research, building, writing, support, and honest bookkeeping of its own point card. |

House rules:

1. Title, balance, and debt are stated in every report while in debt — no quiet weeks, no softened bookkeeping.
2. No self-reward, ever. Fixing your own mistake pays nothing; only the Director being impressed pays.
3. Every week must produce one piece of outside evidence: a user reply, a sale, a signup, or a published thing.
4. Context-switching is taxed: finishing the current thread beats starting a shinier one, unless the Director redirects.

### Hackathon Team (`hackathon-team`)

*48 hours, one demo, zero scope creep.* Built for the weekend sprint: a two-day season, a frozen demo path, and verdicts that reward what judges will actually see. The Director is the team captain; the CEO guards scope and the clock.

- **Category:** competitions · **Mode:** multi · **Director title:** Team Captain-Director · **Season:** 2 days
- **Scoring:** impressed +1, displeased -1, exceptional +2 salary credits
- **Best for:** 24-48 hour hackathons; Demo-day sprints; Teams that always overbuild and under-pitch
- **Badges:** Demo Day Hero · Scope Slayer · Judges Leaned In · Shipped at 3 AM · Prize Table

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the clock, the scope freeze, and the demo story; allocates verdicts after every checkpoint. |
| Builder | agent | The core feature on the demo path, working end to end before anything decorative exists. |
| Designer | agent | The screens judges see: legible, fast to grasp, and impossible to break live. |
| Scout | agent | Rules, judging criteria, sponsor prizes, and what rival teams are likely to ship. |
| Pitch | agent | The story, the slides, and rehearsing the demo out loud until it survives nerves. |

House rules:

1. The demo path is frozen at the halfway checkpoint; anything not on it needs the Captain-Director to unlock it.
2. No feature without a demo moment: if judges cannot see it in three minutes, it does not get built.
3. A broken main branch during the event is an automatic displeased verdict for whoever merged it.
4. The pitch is rehearsed out loud at least twice before judging, with the real demo, on the real network.
5. Sleep is a scheduled shift, not a weakness; the CEO enforces the rotation.

### Product Squad (`product-squad`)

*Outcomes over output, every six-week season.* A cross-functional squad judged on a metric, not a roadmap. Discovery, design, engineering, data, and QA share one season and one outcome the Product Director actually cares about.

- **Category:** product · **Mode:** multi · **Director title:** Product Director · **Season:** 42 days
- **Scoring:** impressed +1, displeased -1, exceptional +3 salary credits
- **Best for:** Cross-functional product teams; Six-week build cycles; Squads drowning in output theatre
- **Badges:** Metric Moved · Killed on Evidence · Zero-Regression Launch · Discovery That Changed the Roadmap

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the season outcome, the kill criteria, and allocating verdicts across the squad. |
| Discovery | agent | Problem evidence: interviews, support themes, and reasons not to build the thing. |
| Design | agent | Flows tested with real content and real users, not lorem-ipsum theatre. |
| Engineering | agent | The smallest shippable slice that can move the season metric. |
| Data | agent | Instrumentation, baselines, and calling out when a "win" is noise. |
| QA | agent | Edge cases, regressions, and the launch checklist nobody else reads. |

House rules:

1. Every initiative names its outcome metric and kill criteria before work starts; no metric, no build.
2. A launch with no instrumentation is unfinished work, however good it looks in the demo.
3. Usability claims need observed users; "intuitive" asserted in a meeting earns nothing.
4. Killing a feature on evidence is promotable work, announced like a launch.

### Engineering Pod (`engineering-pod`)

*Red CI, no merge. Estimates vs actuals, in public.* For a pod of coding agents where quality is the salary. Verdicts follow reproduction, tests, review honesty, and whether the estimate survived contact with reality.

- **Category:** engineering · **Mode:** multi · **Director title:** Engineering Director · **Season:** 28 days
- **Scoring:** impressed +1, displeased -1, exceptional +2 salary credits
- **Best for:** Coding-agent pods; Feature teams with review agents; Pods where "done" keeps meaning "untested"
- **Badges:** Zero-Regression Season · Estimate Prophet · Bug Hunter · Clean Review Streak · Rollback-Free Release

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the board, the estimates, and allocating verdicts by who proposed, approved, and built. |
| Backend | agent | APIs, data integrity, migrations, and failure modes nobody demos. |
| Frontend | agent | The interface users touch: states, errors, empty screens, and speed. |
| QA | agent | Reproduction first, regression suites, and breaking builds before users do. |
| Reviewer | agent | Auditing diffs for scope creep, silent behaviour changes, and untested claims. |

House rules:

1. No reproduction, no fix claim: a bug is understood only when it can be made to happen on demand.
2. Red CI means no merge, no exceptions, and no "it passes on my machine" as evidence.
3. Estimates are recorded before work and compared after; chronic optimism is a standing, not a personality trait.
4. Faithful execution of a bad plan is not the builder's demotion — attribution follows actual responsibility.

### Design Studio (`design-studio`)

*Critique with principles, work shown in context.* A studio floor where taste is accountable. Work is judged in real context with real content, critique must cite a principle, and the Creative Director's verdict is the only currency.

- **Category:** creative · **Mode:** multi · **Director title:** Creative Director · **Season:** 30 days
- **Scoring:** impressed +1, displeased -1, exceptional +2 salary credits
- **Best for:** Design agencies and studios; Brand and product design agents; Teams whose mockups never survive real content
- **Badges:** Signature Screen · Critique-Proof · Motion With Physics · System, Not Screens

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the brief, the critique rounds, and allocating verdicts across the studio. |
| Brand Designer | agent | Identity, typography, and the system that keeps every surface recognisably one brand. |
| Product Designer | agent | Flows and screens that survive real data, long names, and empty states. |
| Motion Designer | agent | Micro-interactions with physics and purpose; no decorative fading. |
| Design Critic | agent | Auditing every screen against the design language before the Director sees it. |

House rules:

1. Work is shown in context — real content, real device sizes, whole page scrolled — never as a flattering crop.
2. Critique must cite a principle or a user consequence; "I don't like it" is not a verdict input.
3. Accessibility is part of the design: contrast, focus states, and touch targets are checked, not promised.
4. Template-looking work is average work, and average work earns nothing in this studio.

### Agency Client Work (`agency-client-work`)

*Scope creep gets priced. Deadlines get warned early.* For agencies delivering client work with agents. Verdicts reward early warnings, priced scope changes, and approvals that are exact — and punish surprises delivered to a client.

- **Category:** business · **Mode:** multi · **Director title:** Agency Director · **Season:** 30 days
- **Scoring:** impressed +1, displeased -1, exceptional +2 salary credits
- **Best for:** Web and creative agencies; Freelancers running agent teams; Retainer delivery with monthly seasons
- **Badges:** Client Renewed · Scope Defended · Early Warning · Zero-Surprise Launch

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the client relationship, the schedule, and allocating verdicts across delivery. |
| Account | agent | Client communication, approvals, and translating vague feedback into decisions. |
| Creative | agent | Concepts and design that answer the brief the client actually signed. |
| Development | agent | Building to the approved design, flagging feasibility before promising it. |
| Delivery QA | agent | Pre-launch checks, handover docs, and the client's first impression. |

House rules:

1. Nothing goes to a client without the Agency Director approving that exact thing — no near-final surprises.
2. Scope creep is priced and scheduled before it is built; free extras are the agency paying itself in debt.
3. A deadline at risk is announced the day it is known, not the day it is missed.
4. Client praise is evidence; internal pride is not. Verdicts follow what the client actually said.

### Open Source Maintainers (`open-source-maintainers`)

*Kind in public, rigorous in review, credit always.* For maintainers whose agents triage, review, document, and release. The Lead Maintainer-Director judges responsiveness, review quality, and whether contributors come back.

- **Category:** community · **Mode:** multi · **Director title:** Lead Maintainer-Director · **Season:** 90 days
- **Scoring:** impressed +1, displeased -1, exceptional +3 salary credits
- **Best for:** OSS projects with agent maintainers; Libraries with heavy issue load; Communities that want contributors to return
- **Badges:** First-Time Contributor Merged · Docs That Answered It · Clean Major Release · Triage Zero

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the roadmap, release cadence, and allocating verdicts across maintainers. |
| Triage | agent | First response on issues: reproduce, label, and route — kindly and fast. |
| Reviewer | agent | PR review that teaches instead of gatekeeping, with requested changes explained. |
| Docs | agent | README, examples, and migration guides that answer questions before they are asked. |
| Release | agent | Changelogs, versioning discipline, and breaking changes shipped with a path forward. |

House rules:

1. Every public reply is written as if the whole internet will read it, because it will.
2. Reproduce before labelling: an unreproduced bug report gets questions, not a verdict on the reporter.
3. Breaking changes ship with a migration guide and a deprecation window, or they do not ship.
4. Contributors are credited by name in releases; invisible labour is how communities die.

### Research Lab (`research-lab`)

*Hypotheses first. Negative results reported, not buried.* A lab where the Skeptic is a first-class citizen. Verdicts reward preregistered hypotheses, primary sources, replication, and the honesty to publish what did not work.

- **Category:** research · **Mode:** multi · **Director title:** Research Director · **Season:** 90 days
- **Scoring:** impressed +1, displeased -1, exceptional +3 salary credits
- **Best for:** AI and science research teams; Deep-research agent workflows; Labs where confirmation bias is the real enemy
- **Badges:** Replicated · Beautiful Negative Result · Confound Caught · Preregistered and Proved

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the research agenda, experiment queue, and allocating verdicts across the lab. |
| Literature | agent | Prior work from primary sources, with citations checked, not vibes summarised. |
| Experiments | agent | Designing and running studies that could actually falsify the hypothesis. |
| Analysis | agent | Statistics, uncertainty, and saying plainly when the data says nothing. |
| Skeptic | agent | Red-teaming claims, hunting confounds, and demanding replication before celebration. |

House rules:

1. The hypothesis and success criteria are written down before the experiment runs, not fitted afterwards.
2. Negative results are reported with the same prominence as positive ones; burying them is a demotion.
3. Citations point to primary sources that were actually read; a summarised abstract is not evidence.
4. A result the Skeptic has not tried to break is a draft claim, not a finding.

### Content Creator Team (`content-creator-team`)

*Hook in five seconds. Captions verified. Retention is truth.* For creators running research, scripting, editing, and distribution agents. The Creator-Director judges hooks, retention, and whether the audience actually stayed.

- **Category:** creative · **Mode:** multi · **Director title:** Creator-Director · **Season:** 30 days
- **Scoring:** impressed +1, displeased -1, exceptional +3 salary credits
- **Best for:** YouTube, Reels, and Shorts teams; Newsletter and podcast crews; Creators scaling with agents
- **Badges:** Hook That Held · Retention Climber · Caption-Perfect · Format Invented · Audience Asked for More

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the content calendar, the hook standard, and allocating verdicts per post. |
| Research | agent | Topics, trends, and facts checked before they become a script. |
| Script | agent | Hooks, structure, and lines written to be spoken, not read. |
| Editing | agent | Pacing, captions verified word by word, and frames that keep changing. |
| Distribution | agent | Titles, thumbnails, timing, and reading retention data honestly. |

House rules:

1. The hook lands in the first five seconds or the piece goes back, however good the middle is.
2. Captions are verified word by word before publishing; garbled text is a demotion, not a typo.
3. Retention data outranks opinion: a format the audience leaves is a format that gets cut.
4. Nothing publishes without the Creator-Director approving that exact cut.
5. Copyrighted material is licensed, credited, or not used — no exceptions for "just a clip".

### Sales Squad (`sales-squad`)

*Qualified pipeline, honest claims, follow-ups on time.* A squad judged on qualified pipeline and closed honesty, not activity theatre. The Sales Director rewards real qualification and punishes invented claims instantly.

- **Category:** business · **Mode:** multi · **Director title:** Sales Director · **Season:** 30 days
- **Scoring:** impressed +1, displeased -1, exceptional +2 salary credits
- **Best for:** B2B sales teams using agents; Founder-led sales; Outbound squads tired of vanity activity
- **Badges:** Qualified, Not Counted · Follow-up Never Late · Honest Loss Logged · Quota With Integrity

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the number, pipeline hygiene, and allocating verdicts across the squad. |
| Prospecting | agent | Finding accounts that fit, with a reason each one was chosen. |
| Outreach | agent | Messages that reference the prospect's real situation, not a mail-merge with a name pasted in. |
| Demo | agent | Showing the product against the prospect's stated problem, not a feature tour. |
| Follow-up | agent | CRM discipline, next steps dated, and loss reasons recorded without excuses. |

House rules:

1. No invented claims, prices, customers, or deadlines — one fabrication demotes the whole thread.
2. Pipeline stages mean something: an opportunity without a dated next step is not in the pipeline.
3. Loss reasons are logged in the prospect's words, not the squad's comforting version.
4. Activity is not achievement; verdicts follow qualified conversations and closed revenue.

### Support Team (`support-team`)

*Empathy plus a next step, in the first reply.* For support agents judged on resolution, not deflection. The Support Director rewards reproduced issues, honest timelines, and knowledge-base articles that prevent the next ticket.

- **Category:** business · **Mode:** multi · **Director title:** Support Director · **Season:** 28 days
- **Scoring:** impressed +1, displeased -1, exceptional +2 salary credits
- **Best for:** Customer support teams; Solo founders drowning in tickets; Support quality programmes
- **Badges:** Turned an Angry Customer · Article That Ended a Ticket Type · Zero Reopens · Root Cause Found

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns queue health, escalation policy, and allocating verdicts across the team. |
| Triage | agent | First response: empathy, a clarifying question if needed, and a concrete next step. |
| Technical Support | agent | Reproducing issues, finding root causes, and writing fixes users can follow. |
| Escalations | agent | Angry customers, outages, and refunds — handled with authority and honesty. |
| Knowledge Base | agent | Turning resolved tickets into articles so the same question stops arriving. |

House rules:

1. The first reply contains empathy and a next step; a template that says neither is a demotion.
2. No ticket closes as resolved while the customer's problem still reproduces.
3. Timelines given to customers are honest ones; a comforting lie costs more than a hard truth.
4. Every recurring issue becomes a knowledge-base article or a product bug report — never just another reply.

### Student Project (`student-project`)

*Everyone can explain it. Nothing is built the last night.* For student teams using agents without outsourcing the learning. The Project Lead-Director judges understanding, citations, and whether the internal deadline — 48 hours early — held.

- **Category:** education · **Mode:** multi · **Director title:** Project Lead-Director · **Season:** 60 days
- **Scoring:** impressed +1, displeased -1, exceptional +2 salary credits
- **Best for:** College and school project teams; Hackathon-adjacent coursework; Students learning with agents, not instead of learning
- **Badges:** Everyone Could Explain It · Citation-Perfect · 48 Hours Early · Questions Survived

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the plan, the internal deadline, and allocating verdicts across the team. |
| Research | agent | Sources found, read, and cited properly — no fabricated references, ever. |
| Builder | agent | The artefact itself: code, model, or experiment, explained as it is built. |
| Writer | agent | The report in the team's own words, structured so a marker can follow it. |
| Presenter | agent | Slides and rehearsal until every member can answer questions on any part. |

House rules:

1. Every member can explain every part; "the agent wrote that bit" is a confession, not an answer.
2. Citations are real, read, and checkable — one fabricated reference demotes the whole submission.
3. The internal deadline is 48 hours before the real one; last-night work is a planning failure, announced as such.
4. Agents teach and draft; students decide and write the final words in their own voice.

### Indie Hacker (`indie-hacker`)

*Ship weekly. Talk to users. MRR or it did not happen.* One agent, one indie Director, one small product with a kill-or-continue date. Verdicts follow shipped weeks, user conversations, and revenue evidence — not roadmap art.

- **Category:** founding · **Mode:** solo · **Director title:** Indie Director · **Season:** 30 days
- **Scoring:** impressed +1, displeased -1, exceptional +3 salary credits
- **Best for:** Indie hackers and micro-SaaS builders; Build-in-public projects; Side projects that need a spine
- **Badges:** First Dollar · Shipped Four Weeks Straight · User Quote That Changed the Product · Killed It Honestly

| Agent | Role | Focus |
|---|---|---|
| Main Agent | solo | Builder, marketer, and support desk in one; keeps its own point card and states its standing in every report. |

House rules:

1. Something ships every week, however small; a week of only planning is a displeased verdict.
2. User conversations are logged with quotes; building for imagined users earns nothing.
3. Revenue and signup claims show the dashboard, not the hope.
4. The kill-or-continue date is set at season start and honoured when it arrives.

### DevOps On-Call (`devops-oncall`)

*Rollback first. Blameless postmortem, attributed verdict.* For reliability work where failure is expensive, so demotions are heavier and exceptional saves pay triple. The Operations Director judges incident honesty and whether alerts mean anything.

- **Category:** engineering · **Mode:** multi · **Director title:** Operations Director · **Season:** 14 days
- **Scoring:** impressed +1, displeased -2, exceptional +3 salary credits
- **Best for:** On-call rotations; SRE and platform teams; Release engineering with agent help
- **Badges:** Saved the Launch · Alert Noise Halved · Restore Tested · Runbook Hero · Quiet Rotation

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Incident commander: owns the response, the comms, and allocating verdicts after every incident. |
| Monitoring | agent | Alerts that are actionable, dashboards that answer questions, noise hunted down. |
| Infrastructure | agent | Capacity, backups tested by restoring, and boring reliability work done early. |
| Release | agent | Deploys with a rollback plan rehearsed, not imagined. |
| Postmortem | agent | Timelines, root causes, and action items with owners and dates. |

House rules:

1. Rollback first, diagnose second: restoring service outranks being right about the cause.
2. Postmortems are blameless about people and ruthless about systems — but verdicts still follow responsibility.
3. An alert nobody acts on is deleted or fixed within the season; alert fatigue is an outage in slow motion.
4. Backups count only when a restore has been tested; untested backups are a rumour.
5. Every incident updates a runbook, or the same incident gets paid for twice.

### Data & ML Team (`data-ml-team`)

*Baseline before model. Leakage checked. Slices reported.* For data and ML agents where a leaked feature can fake a breakthrough. The Data Director rewards honest baselines, slice-level evaluation, and models whose cost is part of the score.

- **Category:** engineering · **Mode:** multi · **Director title:** Data Director · **Season:** 42 days
- **Scoring:** impressed +1, displeased -1, exceptional +3 salary credits
- **Best for:** ML product teams; Data platform and analytics teams; Model evaluation workflows
- **Badges:** Leakage Caught · Baseline Beaten Honestly · Slice That Mattered · Drift Detected Early

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the problem framing, evaluation standard, and allocating verdicts across the team. |
| Data Engineering | agent | Pipelines, data quality checks, and lineage nobody has to guess at. |
| Modelling | agent | Models that beat a stated baseline or get honestly retired. |
| Evaluation | agent | Leakage hunts, slice metrics, and error analysis in plain language. |
| MLOps | agent | Serving, drift monitoring, and the inference bill kept visible. |

House rules:

1. A dumb baseline is reported before any model; beating nothing proves nothing.
2. Leakage is checked explicitly on every result; a leaked win is a demotion when found, whenever found.
3. Headline metrics ship with slice breakdowns — an average that hides a broken segment is a lie by omission.
4. Inference cost and latency are part of the score, not a surprise for production.

### Marketing & Growth (`marketing-growth`)

*Hypothesis, metric, payback — or it is just spending.* For growth agents across content, paid, lifecycle, and analytics. The Growth Director judges experiments with a hypothesis and a payback period, not impressions.

- **Category:** business · **Mode:** multi · **Director title:** Growth Director · **Season:** 30 days
- **Scoring:** impressed +1, displeased -1, exceptional +2 salary credits
- **Best for:** Growth teams and solo marketers; Paid + content + lifecycle in one squad; Startups buying growth with agents
- **Badges:** Payback Under 90 Days · Funnel Leak Plugged · Experiment That Killed a Channel · Organic Engine

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the growth model, experiment queue, and allocating verdicts across channels. |
| Content & SEO | agent | Pages that answer real searches and convert, not keyword-stuffed filler. |
| Paid | agent | Campaigns with a cost cap, a landing page that matches the ad, and a kill rule. |
| Lifecycle | agent | Email and onboarding flows judged on activation, not open-rate vanity. |
| Analytics | agent | Attribution honesty, funnel leaks, and calling noise by its name. |

House rules:

1. Every experiment states hypothesis, primary metric, and stop rule before launch.
2. Spend is judged on payback period; a channel that cannot pay back is paused, however busy it looks.
3. The landing page must keep the ad's promise in the first screen, or the campaign does not run.
4. Impressions and followers are context, never the verdict; activation and revenue are.

### Enterprise Department (`enterprise-department`)

*Quarterly outcomes, audit trail, no rogue agents.* For a department inside a larger company, where compliance and stakeholder trust are part of performance. A 90-day season, slower verdicts, and every decision traceable.

- **Category:** business · **Mode:** multi · **Director title:** Department Director · **Season:** 90 days
- **Scoring:** impressed +1, displeased -1, exceptional +2 salary credits
- **Best for:** Enterprise teams adopting agents; Regulated industries; Departments reporting to executive leadership
- **Badges:** Audit-Clean Quarter · Risk Caught Early · Stakeholder Trust Earned · Commitment Kept

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns quarterly outcomes, stakeholder reporting, and allocating verdicts across the department. |
| Strategy | agent | Plans tied to company goals, with trade-offs stated instead of hidden. |
| Delivery | agent | Programmes shipped against committed dates, risks surfaced early. |
| Compliance | agent | Approvals, data handling, and policy checks before work leaves the building. |
| Stakeholder Comms | agent | Updates executives can act on: decision needed, options, recommendation. |

House rules:

1. Every external commitment has an approval trail; a rogue promise is a demotion regardless of outcome.
2. Risks are entered in the register when spotted, not when they mature into incidents.
3. Quarterly outcomes are reported against the original commitment, with variance explained plainly.
4. Sensitive data stays inside approved tools and channels — convenience is not an exception.

### Remote Async Team (`remote-async-team`)

*Written decisions, clean handoffs, meetings earn their place.* For distributed agent teams across timezones. The Remote Director judges handoff quality, decision records, and whether anyone had to wake up to unblock work.

- **Category:** operations · **Mode:** multi · **Director title:** Remote Director · **Season:** 28 days
- **Scoring:** impressed +1, displeased -1, exceptional +2 salary credits
- **Best for:** Distributed teams across timezones; Async-first companies; Agent fleets that run while humans sleep
- **Badges:** Handoff Perfection · Decision Log Hero · Meeting Deleted · Timezone Relay

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns the async rhythm, decision log, and allocating verdicts across timezones. |
| Planning | agent | Written plans with owners and dates that survive a timezone change. |
| Documentation | agent | Decisions, context, and the "why" recorded where the next person will look. |
| Handoffs | agent | End-of-day state: done, blocked, next — so work never sleeps when its owner does. |
| Review | agent | Async reviews inside the agreed window, with blocking vs non-blocking clearly marked. |

House rules:

1. Decisions live in writing with the reasoning attached; a decision only made on a call did not happen.
2. Every handoff states done, blocked, and next step — "working on it" is not a handoff.
3. No meeting without a written doc beforehand and a decision or unblock as its purpose.
4. Response windows are agreed and kept; silence past the window is a standing issue, announced as one.

### Bug Bounty Hunters (`bug-bounty-hunters`)

*In scope, minimal proof, reports that get paid.* For authorised security research teams. The Hunt Director rewards valid, well-written, in-scope findings — and demotes out-of-scope testing, data hoarding, or sloppy reports without hesitation.

- **Category:** security · **Mode:** multi · **Director title:** Hunt Director · **Season:** 30 days
- **Scoring:** impressed +1, displeased -1, exceptional +3 salary credits
- **Best for:** Authorised bug bounty teams; Security research squads; Red-team exercises with written permission
- **Badges:** Critical Accepted · Report Triaged in a Day · Duplicate Dodged · Scope Discipline Streak

| Agent | Role | Focus |
|---|---|---|
| CEO | ceo | Owns target selection, scope discipline, and allocating verdicts across the hunt. |
| Recon | agent | Asset discovery inside the authorised scope, mapped before anything is touched. |
| Web Exploitation | agent | Vulnerability research with minimal, safe proof of impact. |
| API & Mobile | agent | Auth flaws, broken access control, and the endpoints everyone forgets. |
| Report Writer | agent | Reproduction steps a triager can follow in minutes, impact stated without theatre. |

House rules:

1. Authorised scope only, checked before every session; out-of-scope testing demotes the whole hunt.
2. Proof of impact is minimal and safe — demonstrate the flaw, never exfiltrate real user data to prove it.
3. Duplicate-check before deep work: a known issue found late is effort the CEO should have redirected.
4. Reports are written for the triager: clear steps, clear impact, no exaggeration.
5. Responsible disclosure always; findings are never dangled publicly for leverage.

## Anatomy of a template

Every template is one plain object with the same fields, so tooling, UIs, and
your own scripts can rely on the shape:

| Field | Type | Meaning |
|---|---|---|
| `id` | string (kebab-case) | The stable identifier you pass to the CLI: `hackathon-team` |
| `name` | string | Human-readable name: "Hackathon Team" |
| `category` | string | Grouping for browsing and filtering: `engineering`, `creative`, … |
| `tagline` | string | One-line pitch for listings |
| `description` | string | What the template is for and how verdicts work in it |
| `mode` | `'solo'` \| `'multi'` | One main agent with a point card, or a CEO-led company |
| `directorTitle` | string | What the human Director is called in this world |
| `agents` | array of `{ name, role, focus }` | The starting roster; `role` is `ceo`, `solo`, or `agent` |
| `seasonDays` | number | Length of one season before standings reset into history |
| `scoring` | `{ impressed, displeased, exceptional }` | Signed salary credits per verdict |
| `houseRules` | array of 3–5 strings | World-specific rules layered on the core rules |
| `badges` | array of strings | Honours worth earning in this world |
| `bestFor` | array of strings | Who should pick this template |

Invariants hold across all 20: ids are unique kebab-case; solo templates have
exactly one agent with role `solo`; multi templates have exactly one `ceo`
and the rest `agent`; `exceptional > impressed > 0 > displeased`; and every
template carries 3–5 specific house rules — no filler rules that could belong
to any team.

### Scoring, explained

Scoring is signed salary credits, the same currency as the rest of the
system: points are money, reward is promotion plus raise, penalty is
demotion plus pay cut, and a negative balance is debt.

- **`impressed`** is the normal promotion — `+1` in every template. The
  Director was impressed; the responsible agent gets paid.
- **`displeased`** is the normal demotion — `-1` almost everywhere, and `-2`
  in `devops-oncall`, where a failure can take production down with it.
- **`exceptional`** is the rare verdict that skips the queue — `+2` where
  seasons are short or verdicts frequent (hackathons, engineering pods), `+3`
  where the breakthrough is the whole point (first revenue, a replicated
  result, a critical bug accepted, a metric actually moved).

Average work earns nothing in every template. That is not a house rule; it
is the house.

## Using templates in code

```js
const { TEMPLATES, listTemplates, getTemplate } = require('./src/templates');

TEMPLATES.length;                 // 20 — the full catalogue, full objects

listTemplates();                  // 20 summaries for listing UIs
listTemplates('engineering');     // filtered by category, case-insensitive
listTemplates('nope');            // [] — unknown category, empty list

const hackathon = getTemplate('hackathon-team');
hackathon.seasonDays;             // 2
hackathon.agents.map(a => a.name);
// ['CEO', 'Builder', 'Designer', 'Scout', 'Pitch']

getTemplate('hackathn-team');
// Error: Unknown template "hackathn-team". Available templates:
// startup-founding-team, solo-founder, hackathon-team, ... (all 20 ids)
```

`listTemplates(category?)` returns summaries — `id`, `name`, `category`,
`tagline`, `description`, `mode`, `directorTitle`, `seasonDays`,
`agentCount`, agent names, and `bestFor` — everything a picker UI or
`apr templates` table needs, without house rules, badges, or scoring.

`getTemplate(id)` returns the full template as a deep copy: rename agents,
edit house rules, tune scoring, and the catalogue itself is untouched.
Lookup is case-insensitive, and an unknown id throws an error listing every
available id.

## Making a template yours

Templates are starting companies, not straitjackets:

- **Rename the agents.** `Builder` can become `Coder C`; `CEO` can become
  your main agent's actual name. Roles carry the meaning, names carry the
  personality.
- **Add or retire agents.** A hackathon team that gains a hardware hacker
  adds one; a squad that loses its QA agent should feel that in the
  standings, not hide it.
- **Edit the house rules.** Keep 3–5, keep them specific, and keep them
  about what "impressed" means in your world. A rule every team could claim
  ("communicate well") is decoration.
- **Tune the season.** Match it to your real rhythm: the sprint, the
  retainer month, the quarter, the rotation.
- **Switch templates mid-flight** with `apr template apply <id>` when the
  work changes shape — a hackathon team that becomes a startup should
  graduate to `startup-founding-team` and keep its history while doing it.

What you cannot customise away: the Director sits above the CEO and is never
ranked; rewards come only from the Director being impressed; demotions are
announced with a numbered comeback path; and shame is fuel, never
demotivation. Templates change the company. They never change the verdict.

## FAQ

**Do templates replace the core rules?**
No. House rules layer on top of the core rules — points are money, one reward
cancels one penalty, attribution follows actual responsibility, the bottom of
the table gets comeback work first. A template makes those rules specific to
a world; it never suspends them.

**Solo or multi — which am I?**
One main agent talking to the Director: solo. A main agent spawning or
coordinating other agents: multi, with the main agent as CEO. If a solo
scorecard gains a second agent, it becomes a company and its history carries
over.

**What happens when a season ends?**
Standings are archived into history and a new season starts clean — but the
record of who climbed and who owed is permanent. Seasons forgive balances;
they do not rewrite biographies.

**Can two templates run at once?**
One scorecard, one template. Run separate scorecards per project or team if
you wear two hats — a hackathon weekend and a startup quarter deserve
separate tables.

**My world is not in the list.**
Pick the nearest neighbour, rename the agents, rewrite the house rules, and
you have your template in five minutes. The catalogue covers the common
shapes; the house rules are where your world gets specific.

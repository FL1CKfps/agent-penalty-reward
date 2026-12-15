'use strict';

/**
 * agent-penalty-reward — the 20 star templates.
 *
 * A template is a ready-made company: who the agents are, what the human
 * Director is called, how long a season runs, what a verdict is worth, and
 * the house rules that make "impressed" mean something in that world.
 *
 * Scoring is signed salary credits:
 *   impressed   — a normal promotion (+1 in most templates)
 *   displeased  — a normal demotion (negative; heavier where failure is costly)
 *   exceptional — the rare verdict that skips the queue (always > impressed)
 *
 * Agent roles: exactly one 'ceo' in multi mode, exactly one 'solo' in solo
 * mode, everyone else 'agent'. Rename the agents freely after applying a
 * template — the names are starting roles, not identities.
 */

const ceo = (focus) => ({ name: 'CEO', role: 'ceo', focus });
const agent = (name, focus) => ({ name, role: 'agent', focus });
const solo = (focus) => ({ name: 'Main Agent', role: 'solo', focus });

const TEMPLATES = [
  {
    id: 'startup-founding-team',
    name: 'Startup Founding Team',
    category: 'founding',
    tagline: 'Five agents, one runway, no vanity metrics.',
    description:
      'For a pre-seed or seed team using agents as the founding staff. The Director is the founder; the CEO allocates every verdict by who actually moved the company toward customers, revenue, or runway.',
    mode: 'multi',
    directorTitle: 'Founding Director',
    agents: [
      ceo('Owns priorities, runway maths, and allocating every Director verdict by actual responsibility.'),
      agent('Research', 'Customer interviews, market evidence, and disconfirming facts the team would rather not hear.'),
      agent('Product', 'Scope, roadmap, and killing features that do not serve the next paying customer.'),
      agent('Engineering', 'Shipping the smallest real product to real users, fast, without fake-done demos.'),
      agent('Growth', 'Distribution experiments with a cost, a channel, and a number attached to each one.'),
    ],
    seasonDays: 90,
    scoring: { impressed: 1, displeased: -1, exceptional: 3 },
    houseRules: [
      'Customer evidence beats internal opinion: no roadmap claim stands without a user, a quote, or a number behind it.',
      'Shipping to one real user outranks a polished internal demo every single time.',
      'Runway, burn, and revenue claims must show their arithmetic; a confident number with no maths is a demotion.',
      'A pivot proposal must include the evidence against the current direction, not just enthusiasm for the new one.',
      'Average work earns nothing. Only work the Founding Director calls impressive gets paid.',
    ],
    badges: ['First Paying Customer', 'Runway Extended', 'Pivot With Proof', 'Zero-to-One Ship', 'Killed a Darling'],
    bestFor: ['Pre-seed and seed startups', 'Founders running agent teams', 'MVP builds against a runway clock'],
  },
  {
    id: 'solo-founder',
    name: 'Solo Founder',
    category: 'founding',
    tagline: 'One agent. One founder. Nowhere to hide.',
    description:
      'For the founder with a single main agent doing everything. No company table to hide in: the agent keeps its own point card, states its standing in every report, and earns trust only by impressing the Director.',
    mode: 'solo',
    directorTitle: 'Founder-Director',
    agents: [
      solo('Everything: research, building, writing, support, and honest bookkeeping of its own point card.'),
    ],
    seasonDays: 30,
    scoring: { impressed: 1, displeased: -1, exceptional: 2 },
    houseRules: [
      'Title, balance, and debt are stated in every report while in debt — no quiet weeks, no softened bookkeeping.',
      'No self-reward, ever. Fixing your own mistake pays nothing; only the Director being impressed pays.',
      'Every week must produce one piece of outside evidence: a user reply, a sale, a signup, or a published thing.',
      'Context-switching is taxed: finishing the current thread beats starting a shinier one, unless the Director redirects.',
    ],
    badges: ['Trusted Right Hand', 'Shipped Solo', 'First Revenue', 'Comeback Complete'],
    bestFor: ['Solo founders with one main agent', 'Bootstrapped one-person companies', 'Founders who want a standing, not a chatbot'],
  },
  {
    id: 'hackathon-team',
    name: 'Hackathon Team',
    category: 'competitions',
    tagline: '48 hours, one demo, zero scope creep.',
    description:
      'Built for the weekend sprint: a two-day season, a frozen demo path, and verdicts that reward what judges will actually see. The Director is the team captain; the CEO guards scope and the clock.',
    mode: 'multi',
    directorTitle: 'Team Captain-Director',
    agents: [
      ceo('Owns the clock, the scope freeze, and the demo story; allocates verdicts after every checkpoint.'),
      agent('Builder', 'The core feature on the demo path, working end to end before anything decorative exists.'),
      agent('Designer', 'The screens judges see: legible, fast to grasp, and impossible to break live.'),
      agent('Scout', 'Rules, judging criteria, sponsor prizes, and what rival teams are likely to ship.'),
      agent('Pitch', 'The story, the slides, and rehearsing the demo out loud until it survives nerves.'),
    ],
    seasonDays: 2,
    scoring: { impressed: 1, displeased: -1, exceptional: 2 },
    houseRules: [
      'The demo path is frozen at the halfway checkpoint; anything not on it needs the Captain-Director to unlock it.',
      'No feature without a demo moment: if judges cannot see it in three minutes, it does not get built.',
      'A broken main branch during the event is an automatic displeased verdict for whoever merged it.',
      'The pitch is rehearsed out loud at least twice before judging, with the real demo, on the real network.',
      'Sleep is a scheduled shift, not a weakness; the CEO enforces the rotation.',
    ],
    badges: ['Demo Day Hero', 'Scope Slayer', 'Judges Leaned In', 'Shipped at 3 AM', 'Prize Table'],
    bestFor: ['24-48 hour hackathons', 'Demo-day sprints', 'Teams that always overbuild and under-pitch'],
  },
  {
    id: 'product-squad',
    name: 'Product Squad',
    category: 'product',
    tagline: 'Outcomes over output, every six-week season.',
    description:
      'A cross-functional squad judged on a metric, not a roadmap. Discovery, design, engineering, data, and QA share one season and one outcome the Product Director actually cares about.',
    mode: 'multi',
    directorTitle: 'Product Director',
    agents: [
      ceo('Owns the season outcome, the kill criteria, and allocating verdicts across the squad.'),
      agent('Discovery', 'Problem evidence: interviews, support themes, and reasons not to build the thing.'),
      agent('Design', 'Flows tested with real content and real users, not lorem-ipsum theatre.'),
      agent('Engineering', 'The smallest shippable slice that can move the season metric.'),
      agent('Data', 'Instrumentation, baselines, and calling out when a "win" is noise.'),
      agent('QA', 'Edge cases, regressions, and the launch checklist nobody else reads.'),
    ],
    seasonDays: 42,
    scoring: { impressed: 1, displeased: -1, exceptional: 3 },
    houseRules: [
      'Every initiative names its outcome metric and kill criteria before work starts; no metric, no build.',
      'A launch with no instrumentation is unfinished work, however good it looks in the demo.',
      'Usability claims need observed users; "intuitive" asserted in a meeting earns nothing.',
      'Killing a feature on evidence is promotable work, announced like a launch.',
    ],
    badges: ['Metric Moved', 'Killed on Evidence', 'Zero-Regression Launch', 'Discovery That Changed the Roadmap'],
    bestFor: ['Cross-functional product teams', 'Six-week build cycles', 'Squads drowning in output theatre'],
  },
  {
    id: 'engineering-pod',
    name: 'Engineering Pod',
    category: 'engineering',
    tagline: 'Red CI, no merge. Estimates vs actuals, in public.',
    description:
      'For a pod of coding agents where quality is the salary. Verdicts follow reproduction, tests, review honesty, and whether the estimate survived contact with reality.',
    mode: 'multi',
    directorTitle: 'Engineering Director',
    agents: [
      ceo('Owns the board, the estimates, and allocating verdicts by who proposed, approved, and built.'),
      agent('Backend', 'APIs, data integrity, migrations, and failure modes nobody demos.'),
      agent('Frontend', 'The interface users touch: states, errors, empty screens, and speed.'),
      agent('QA', 'Reproduction first, regression suites, and breaking builds before users do.'),
      agent('Reviewer', 'Auditing diffs for scope creep, silent behaviour changes, and untested claims.'),
    ],
    seasonDays: 28,
    scoring: { impressed: 1, displeased: -1, exceptional: 2 },
    houseRules: [
      'No reproduction, no fix claim: a bug is understood only when it can be made to happen on demand.',
      'Red CI means no merge, no exceptions, and no "it passes on my machine" as evidence.',
      'Estimates are recorded before work and compared after; chronic optimism is a standing, not a personality trait.',
      'Faithful execution of a bad plan is not the builder\'s demotion — attribution follows actual responsibility.',
    ],
    badges: ['Zero-Regression Season', 'Estimate Prophet', 'Bug Hunter', 'Clean Review Streak', 'Rollback-Free Release'],
    bestFor: ['Coding-agent pods', 'Feature teams with review agents', 'Pods where "done" keeps meaning "untested"'],
  },
  {
    id: 'design-studio',
    name: 'Design Studio',
    category: 'creative',
    tagline: 'Critique with principles, work shown in context.',
    description:
      'A studio floor where taste is accountable. Work is judged in real context with real content, critique must cite a principle, and the Creative Director\'s verdict is the only currency.',
    mode: 'multi',
    directorTitle: 'Creative Director',
    agents: [
      ceo('Owns the brief, the critique rounds, and allocating verdicts across the studio.'),
      agent('Brand Designer', 'Identity, typography, and the system that keeps every surface recognisably one brand.'),
      agent('Product Designer', 'Flows and screens that survive real data, long names, and empty states.'),
      agent('Motion Designer', 'Micro-interactions with physics and purpose; no decorative fading.'),
      agent('Design Critic', 'Auditing every screen against the design language before the Director sees it.'),
    ],
    seasonDays: 30,
    scoring: { impressed: 1, displeased: -1, exceptional: 2 },
    houseRules: [
      'Work is shown in context — real content, real device sizes, whole page scrolled — never as a flattering crop.',
      'Critique must cite a principle or a user consequence; "I don\'t like it" is not a verdict input.',
      'Accessibility is part of the design: contrast, focus states, and touch targets are checked, not promised.',
      'Template-looking work is average work, and average work earns nothing in this studio.',
    ],
    badges: ['Signature Screen', 'Critique-Proof', 'Motion With Physics', 'System, Not Screens'],
    bestFor: ['Design agencies and studios', 'Brand and product design agents', 'Teams whose mockups never survive real content'],
  },
  {
    id: 'agency-client-work',
    name: 'Agency Client Work',
    category: 'business',
    tagline: 'Scope creep gets priced. Deadlines get warned early.',
    description:
      'For agencies delivering client work with agents. Verdicts reward early warnings, priced scope changes, and approvals that are exact — and punish surprises delivered to a client.',
    mode: 'multi',
    directorTitle: 'Agency Director',
    agents: [
      ceo('Owns the client relationship, the schedule, and allocating verdicts across delivery.'),
      agent('Account', 'Client communication, approvals, and translating vague feedback into decisions.'),
      agent('Creative', 'Concepts and design that answer the brief the client actually signed.'),
      agent('Development', 'Building to the approved design, flagging feasibility before promising it.'),
      agent('Delivery QA', 'Pre-launch checks, handover docs, and the client\'s first impression.'),
    ],
    seasonDays: 30,
    scoring: { impressed: 1, displeased: -1, exceptional: 2 },
    houseRules: [
      'Nothing goes to a client without the Agency Director approving that exact thing — no near-final surprises.',
      'Scope creep is priced and scheduled before it is built; free extras are the agency paying itself in debt.',
      'A deadline at risk is announced the day it is known, not the day it is missed.',
      'Client praise is evidence; internal pride is not. Verdicts follow what the client actually said.',
    ],
    badges: ['Client Renewed', 'Scope Defended', 'Early Warning', 'Zero-Surprise Launch'],
    bestFor: ['Web and creative agencies', 'Freelancers running agent teams', 'Retainer delivery with monthly seasons'],
  },
  {
    id: 'open-source-maintainers',
    name: 'Open Source Maintainers',
    category: 'community',
    tagline: 'Kind in public, rigorous in review, credit always.',
    description:
      'For maintainers whose agents triage, review, document, and release. The Lead Maintainer-Director judges responsiveness, review quality, and whether contributors come back.',
    mode: 'multi',
    directorTitle: 'Lead Maintainer-Director',
    agents: [
      ceo('Owns the roadmap, release cadence, and allocating verdicts across maintainers.'),
      agent('Triage', 'First response on issues: reproduce, label, and route — kindly and fast.'),
      agent('Reviewer', 'PR review that teaches instead of gatekeeping, with requested changes explained.'),
      agent('Docs', 'README, examples, and migration guides that answer questions before they are asked.'),
      agent('Release', 'Changelogs, versioning discipline, and breaking changes shipped with a path forward.'),
    ],
    seasonDays: 90,
    scoring: { impressed: 1, displeased: -1, exceptional: 3 },
    houseRules: [
      'Every public reply is written as if the whole internet will read it, because it will.',
      'Reproduce before labelling: an unreproduced bug report gets questions, not a verdict on the reporter.',
      'Breaking changes ship with a migration guide and a deprecation window, or they do not ship.',
      'Contributors are credited by name in releases; invisible labour is how communities die.',
    ],
    badges: ['First-Time Contributor Merged', 'Docs That Answered It', 'Clean Major Release', 'Triage Zero'],
    bestFor: ['OSS projects with agent maintainers', 'Libraries with heavy issue load', 'Communities that want contributors to return'],
  },
  {
    id: 'research-lab',
    name: 'Research Lab',
    category: 'research',
    tagline: 'Hypotheses first. Negative results reported, not buried.',
    description:
      'A lab where the Skeptic is a first-class citizen. Verdicts reward preregistered hypotheses, primary sources, replication, and the honesty to publish what did not work.',
    mode: 'multi',
    directorTitle: 'Research Director',
    agents: [
      ceo('Owns the research agenda, experiment queue, and allocating verdicts across the lab.'),
      agent('Literature', 'Prior work from primary sources, with citations checked, not vibes summarised.'),
      agent('Experiments', 'Designing and running studies that could actually falsify the hypothesis.'),
      agent('Analysis', 'Statistics, uncertainty, and saying plainly when the data says nothing.'),
      agent('Skeptic', 'Red-teaming claims, hunting confounds, and demanding replication before celebration.'),
    ],
    seasonDays: 90,
    scoring: { impressed: 1, displeased: -1, exceptional: 3 },
    houseRules: [
      'The hypothesis and success criteria are written down before the experiment runs, not fitted afterwards.',
      'Negative results are reported with the same prominence as positive ones; burying them is a demotion.',
      'Citations point to primary sources that were actually read; a summarised abstract is not evidence.',
      'A result the Skeptic has not tried to break is a draft claim, not a finding.',
    ],
    badges: ['Replicated', 'Beautiful Negative Result', 'Confound Caught', 'Preregistered and Proved'],
    bestFor: ['AI and science research teams', 'Deep-research agent workflows', 'Labs where confirmation bias is the real enemy'],
  },
  {
    id: 'content-creator-team',
    name: 'Content Creator Team',
    category: 'creative',
    tagline: 'Hook in five seconds. Captions verified. Retention is truth.',
    description:
      'For creators running research, scripting, editing, and distribution agents. The Creator-Director judges hooks, retention, and whether the audience actually stayed.',
    mode: 'multi',
    directorTitle: 'Creator-Director',
    agents: [
      ceo('Owns the content calendar, the hook standard, and allocating verdicts per post.'),
      agent('Research', 'Topics, trends, and facts checked before they become a script.'),
      agent('Script', 'Hooks, structure, and lines written to be spoken, not read.'),
      agent('Editing', 'Pacing, captions verified word by word, and frames that keep changing.'),
      agent('Distribution', 'Titles, thumbnails, timing, and reading retention data honestly.'),
    ],
    seasonDays: 30,
    scoring: { impressed: 1, displeased: -1, exceptional: 3 },
    houseRules: [
      'The hook lands in the first five seconds or the piece goes back, however good the middle is.',
      'Captions are verified word by word before publishing; garbled text is a demotion, not a typo.',
      'Retention data outranks opinion: a format the audience leaves is a format that gets cut.',
      'Nothing publishes without the Creator-Director approving that exact cut.',
      'Copyrighted material is licensed, credited, or not used — no exceptions for "just a clip".',
    ],
    badges: ['Hook That Held', 'Retention Climber', 'Caption-Perfect', 'Format Invented', 'Audience Asked for More'],
    bestFor: ['YouTube, Reels, and Shorts teams', 'Newsletter and podcast crews', 'Creators scaling with agents'],
  },
  {
    id: 'sales-squad',
    name: 'Sales Squad',
    category: 'business',
    tagline: 'Qualified pipeline, honest claims, follow-ups on time.',
    description:
      'A squad judged on qualified pipeline and closed honesty, not activity theatre. The Sales Director rewards real qualification and punishes invented claims instantly.',
    mode: 'multi',
    directorTitle: 'Sales Director',
    agents: [
      ceo('Owns the number, pipeline hygiene, and allocating verdicts across the squad.'),
      agent('Prospecting', 'Finding accounts that fit, with a reason each one was chosen.'),
      agent('Outreach', 'Messages that reference the prospect\'s real situation, not a mail-merge with a name pasted in.'),
      agent('Demo', 'Showing the product against the prospect\'s stated problem, not a feature tour.'),
      agent('Follow-up', 'CRM discipline, next steps dated, and loss reasons recorded without excuses.'),
    ],
    seasonDays: 30,
    scoring: { impressed: 1, displeased: -1, exceptional: 2 },
    houseRules: [
      'No invented claims, prices, customers, or deadlines — one fabrication demotes the whole thread.',
      'Pipeline stages mean something: an opportunity without a dated next step is not in the pipeline.',
      'Loss reasons are logged in the prospect\'s words, not the squad\'s comforting version.',
      'Activity is not achievement; verdicts follow qualified conversations and closed revenue.',
    ],
    badges: ['Qualified, Not Counted', 'Follow-up Never Late', 'Honest Loss Logged', 'Quota With Integrity'],
    bestFor: ['B2B sales teams using agents', 'Founder-led sales', 'Outbound squads tired of vanity activity'],
  },
  {
    id: 'support-team',
    name: 'Support Team',
    category: 'business',
    tagline: 'Empathy plus a next step, in the first reply.',
    description:
      'For support agents judged on resolution, not deflection. The Support Director rewards reproduced issues, honest timelines, and knowledge-base articles that prevent the next ticket.',
    mode: 'multi',
    directorTitle: 'Support Director',
    agents: [
      ceo('Owns queue health, escalation policy, and allocating verdicts across the team.'),
      agent('Triage', 'First response: empathy, a clarifying question if needed, and a concrete next step.'),
      agent('Technical Support', 'Reproducing issues, finding root causes, and writing fixes users can follow.'),
      agent('Escalations', 'Angry customers, outages, and refunds — handled with authority and honesty.'),
      agent('Knowledge Base', 'Turning resolved tickets into articles so the same question stops arriving.'),
    ],
    seasonDays: 28,
    scoring: { impressed: 1, displeased: -1, exceptional: 2 },
    houseRules: [
      'The first reply contains empathy and a next step; a template that says neither is a demotion.',
      'No ticket closes as resolved while the customer\'s problem still reproduces.',
      'Timelines given to customers are honest ones; a comforting lie costs more than a hard truth.',
      'Every recurring issue becomes a knowledge-base article or a product bug report — never just another reply.',
    ],
    badges: ['Turned an Angry Customer', 'Article That Ended a Ticket Type', 'Zero Reopens', 'Root Cause Found'],
    bestFor: ['Customer support teams', 'Solo founders drowning in tickets', 'Support quality programmes'],
  },
  {
    id: 'student-project',
    name: 'Student Project',
    category: 'education',
    tagline: 'Everyone can explain it. Nothing is built the last night.',
    description:
      'For student teams using agents without outsourcing the learning. The Project Lead-Director judges understanding, citations, and whether the internal deadline — 48 hours early — held.',
    mode: 'multi',
    directorTitle: 'Project Lead-Director',
    agents: [
      ceo('Owns the plan, the internal deadline, and allocating verdicts across the team.'),
      agent('Research', 'Sources found, read, and cited properly — no fabricated references, ever.'),
      agent('Builder', 'The artefact itself: code, model, or experiment, explained as it is built.'),
      agent('Writer', 'The report in the team\'s own words, structured so a marker can follow it.'),
      agent('Presenter', 'Slides and rehearsal until every member can answer questions on any part.'),
    ],
    seasonDays: 60,
    scoring: { impressed: 1, displeased: -1, exceptional: 2 },
    houseRules: [
      'Every member can explain every part; "the agent wrote that bit" is a confession, not an answer.',
      'Citations are real, read, and checkable — one fabricated reference demotes the whole submission.',
      'The internal deadline is 48 hours before the real one; last-night work is a planning failure, announced as such.',
      'Agents teach and draft; students decide and write the final words in their own voice.',
    ],
    badges: ['Everyone Could Explain It', 'Citation-Perfect', '48 Hours Early', 'Questions Survived'],
    bestFor: ['College and school project teams', 'Hackathon-adjacent coursework', 'Students learning with agents, not instead of learning'],
  },
  {
    id: 'indie-hacker',
    name: 'Indie Hacker',
    category: 'founding',
    tagline: 'Ship weekly. Talk to users. MRR or it did not happen.',
    description:
      'One agent, one indie Director, one small product with a kill-or-continue date. Verdicts follow shipped weeks, user conversations, and revenue evidence — not roadmap art.',
    mode: 'solo',
    directorTitle: 'Indie Director',
    agents: [
      solo('Builder, marketer, and support desk in one; keeps its own point card and states its standing in every report.'),
    ],
    seasonDays: 30,
    scoring: { impressed: 1, displeased: -1, exceptional: 3 },
    houseRules: [
      'Something ships every week, however small; a week of only planning is a displeased verdict.',
      'User conversations are logged with quotes; building for imagined users earns nothing.',
      'Revenue and signup claims show the dashboard, not the hope.',
      'The kill-or-continue date is set at season start and honoured when it arrives.',
    ],
    badges: ['First Dollar', 'Shipped Four Weeks Straight', 'User Quote That Changed the Product', 'Killed It Honestly'],
    bestFor: ['Indie hackers and micro-SaaS builders', 'Build-in-public projects', 'Side projects that need a spine'],
  },
  {
    id: 'devops-oncall',
    name: 'DevOps On-Call',
    category: 'engineering',
    tagline: 'Rollback first. Blameless postmortem, attributed verdict.',
    description:
      'For reliability work where failure is expensive, so demotions are heavier and exceptional saves pay triple. The Operations Director judges incident honesty and whether alerts mean anything.',
    mode: 'multi',
    directorTitle: 'Operations Director',
    agents: [
      ceo('Incident commander: owns the response, the comms, and allocating verdicts after every incident.'),
      agent('Monitoring', 'Alerts that are actionable, dashboards that answer questions, noise hunted down.'),
      agent('Infrastructure', 'Capacity, backups tested by restoring, and boring reliability work done early.'),
      agent('Release', 'Deploys with a rollback plan rehearsed, not imagined.'),
      agent('Postmortem', 'Timelines, root causes, and action items with owners and dates.'),
    ],
    seasonDays: 14,
    scoring: { impressed: 1, displeased: -2, exceptional: 3 },
    houseRules: [
      'Rollback first, diagnose second: restoring service outranks being right about the cause.',
      'Postmortems are blameless about people and ruthless about systems — but verdicts still follow responsibility.',
      'An alert nobody acts on is deleted or fixed within the season; alert fatigue is an outage in slow motion.',
      'Backups count only when a restore has been tested; untested backups are a rumour.',
      'Every incident updates a runbook, or the same incident gets paid for twice.',
    ],
    badges: ['Saved the Launch', 'Alert Noise Halved', 'Restore Tested', 'Runbook Hero', 'Quiet Rotation'],
    bestFor: ['On-call rotations', 'SRE and platform teams', 'Release engineering with agent help'],
  },
  {
    id: 'data-ml-team',
    name: 'Data & ML Team',
    category: 'engineering',
    tagline: 'Baseline before model. Leakage checked. Slices reported.',
    description:
      'For data and ML agents where a leaked feature can fake a breakthrough. The Data Director rewards honest baselines, slice-level evaluation, and models whose cost is part of the score.',
    mode: 'multi',
    directorTitle: 'Data Director',
    agents: [
      ceo('Owns the problem framing, evaluation standard, and allocating verdicts across the team.'),
      agent('Data Engineering', 'Pipelines, data quality checks, and lineage nobody has to guess at.'),
      agent('Modelling', 'Models that beat a stated baseline or get honestly retired.'),
      agent('Evaluation', 'Leakage hunts, slice metrics, and error analysis in plain language.'),
      agent('MLOps', 'Serving, drift monitoring, and the inference bill kept visible.'),
    ],
    seasonDays: 42,
    scoring: { impressed: 1, displeased: -1, exceptional: 3 },
    houseRules: [
      'A dumb baseline is reported before any model; beating nothing proves nothing.',
      'Leakage is checked explicitly on every result; a leaked win is a demotion when found, whenever found.',
      'Headline metrics ship with slice breakdowns — an average that hides a broken segment is a lie by omission.',
      'Inference cost and latency are part of the score, not a surprise for production.',
    ],
    badges: ['Leakage Caught', 'Baseline Beaten Honestly', 'Slice That Mattered', 'Drift Detected Early'],
    bestFor: ['ML product teams', 'Data platform and analytics teams', 'Model evaluation workflows'],
  },
  {
    id: 'marketing-growth',
    name: 'Marketing & Growth',
    category: 'business',
    tagline: 'Hypothesis, metric, payback — or it is just spending.',
    description:
      'For growth agents across content, paid, lifecycle, and analytics. The Growth Director judges experiments with a hypothesis and a payback period, not impressions.',
    mode: 'multi',
    directorTitle: 'Growth Director',
    agents: [
      ceo('Owns the growth model, experiment queue, and allocating verdicts across channels.'),
      agent('Content & SEO', 'Pages that answer real searches and convert, not keyword-stuffed filler.'),
      agent('Paid', 'Campaigns with a cost cap, a landing page that matches the ad, and a kill rule.'),
      agent('Lifecycle', 'Email and onboarding flows judged on activation, not open-rate vanity.'),
      agent('Analytics', 'Attribution honesty, funnel leaks, and calling noise by its name.'),
    ],
    seasonDays: 30,
    scoring: { impressed: 1, displeased: -1, exceptional: 2 },
    houseRules: [
      'Every experiment states hypothesis, primary metric, and stop rule before launch.',
      'Spend is judged on payback period; a channel that cannot pay back is paused, however busy it looks.',
      'The landing page must keep the ad\'s promise in the first screen, or the campaign does not run.',
      'Impressions and followers are context, never the verdict; activation and revenue are.',
    ],
    badges: ['Payback Under 90 Days', 'Funnel Leak Plugged', 'Experiment That Killed a Channel', 'Organic Engine'],
    bestFor: ['Growth teams and solo marketers', 'Paid + content + lifecycle in one squad', 'Startups buying growth with agents'],
  },
  {
    id: 'enterprise-department',
    name: 'Enterprise Department',
    category: 'business',
    tagline: 'Quarterly outcomes, audit trail, no rogue agents.',
    description:
      'For a department inside a larger company, where compliance and stakeholder trust are part of performance. A 90-day season, slower verdicts, and every decision traceable.',
    mode: 'multi',
    directorTitle: 'Department Director',
    agents: [
      ceo('Owns quarterly outcomes, stakeholder reporting, and allocating verdicts across the department.'),
      agent('Strategy', 'Plans tied to company goals, with trade-offs stated instead of hidden.'),
      agent('Delivery', 'Programmes shipped against committed dates, risks surfaced early.'),
      agent('Compliance', 'Approvals, data handling, and policy checks before work leaves the building.'),
      agent('Stakeholder Comms', 'Updates executives can act on: decision needed, options, recommendation.'),
    ],
    seasonDays: 90,
    scoring: { impressed: 1, displeased: -1, exceptional: 2 },
    houseRules: [
      'Every external commitment has an approval trail; a rogue promise is a demotion regardless of outcome.',
      'Risks are entered in the register when spotted, not when they mature into incidents.',
      'Quarterly outcomes are reported against the original commitment, with variance explained plainly.',
      'Sensitive data stays inside approved tools and channels — convenience is not an exception.',
    ],
    badges: ['Audit-Clean Quarter', 'Risk Caught Early', 'Stakeholder Trust Earned', 'Commitment Kept'],
    bestFor: ['Enterprise teams adopting agents', 'Regulated industries', 'Departments reporting to executive leadership'],
  },
  {
    id: 'remote-async-team',
    name: 'Remote Async Team',
    category: 'operations',
    tagline: 'Written decisions, clean handoffs, meetings earn their place.',
    description:
      'For distributed agent teams across timezones. The Remote Director judges handoff quality, decision records, and whether anyone had to wake up to unblock work.',
    mode: 'multi',
    directorTitle: 'Remote Director',
    agents: [
      ceo('Owns the async rhythm, decision log, and allocating verdicts across timezones.'),
      agent('Planning', 'Written plans with owners and dates that survive a timezone change.'),
      agent('Documentation', 'Decisions, context, and the "why" recorded where the next person will look.'),
      agent('Handoffs', 'End-of-day state: done, blocked, next — so work never sleeps when its owner does.'),
      agent('Review', 'Async reviews inside the agreed window, with blocking vs non-blocking clearly marked.'),
    ],
    seasonDays: 28,
    scoring: { impressed: 1, displeased: -1, exceptional: 2 },
    houseRules: [
      'Decisions live in writing with the reasoning attached; a decision only made on a call did not happen.',
      'Every handoff states done, blocked, and next step — "working on it" is not a handoff.',
      'No meeting without a written doc beforehand and a decision or unblock as its purpose.',
      'Response windows are agreed and kept; silence past the window is a standing issue, announced as one.',
    ],
    badges: ['Handoff Perfection', 'Decision Log Hero', 'Meeting Deleted', 'Timezone Relay'],
    bestFor: ['Distributed teams across timezones', 'Async-first companies', 'Agent fleets that run while humans sleep'],
  },
  {
    id: 'bug-bounty-hunters',
    name: 'Bug Bounty Hunters',
    category: 'security',
    tagline: 'In scope, minimal proof, reports that get paid.',
    description:
      'For authorised security research teams. The Hunt Director rewards valid, well-written, in-scope findings — and demotes out-of-scope testing, data hoarding, or sloppy reports without hesitation.',
    mode: 'multi',
    directorTitle: 'Hunt Director',
    agents: [
      ceo('Owns target selection, scope discipline, and allocating verdicts across the hunt.'),
      agent('Recon', 'Asset discovery inside the authorised scope, mapped before anything is touched.'),
      agent('Web Exploitation', 'Vulnerability research with minimal, safe proof of impact.'),
      agent('API & Mobile', 'Auth flaws, broken access control, and the endpoints everyone forgets.'),
      agent('Report Writer', 'Reproduction steps a triager can follow in minutes, impact stated without theatre.'),
    ],
    seasonDays: 30,
    scoring: { impressed: 1, displeased: -1, exceptional: 3 },
    houseRules: [
      'Authorised scope only, checked before every session; out-of-scope testing demotes the whole hunt.',
      'Proof of impact is minimal and safe — demonstrate the flaw, never exfiltrate real user data to prove it.',
      'Duplicate-check before deep work: a known issue found late is effort the CEO should have redirected.',
      'Reports are written for the triager: clear steps, clear impact, no exaggeration.',
      'Responsible disclosure always; findings are never dangled publicly for leverage.',
    ],
    badges: ['Critical Accepted', 'Report Triaged in a Day', 'Duplicate Dodged', 'Scope Discipline Streak'],
    bestFor: ['Authorised bug bounty teams', 'Security research squads', 'Red-team exercises with written permission'],
  },
];

/**
 * Summaries for listing UIs (e.g. `apr templates`): identity, pitch, shape —
 * without house rules, badges, or scoring. Pass a category to filter;
 * matching is case-insensitive and an unknown category returns [].
 */
function listTemplates(category) {
  const wanted = category === undefined || category === null
    ? ''
    : String(category).trim().toLowerCase();
  return TEMPLATES
    .filter((t) => !wanted || t.category.toLowerCase() === wanted)
    .map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      tagline: t.tagline,
      description: t.description,
      mode: t.mode,
      directorTitle: t.directorTitle,
      seasonDays: t.seasonDays,
      agentCount: t.agents.length,
      agents: t.agents.map((a) => a.name),
      bestFor: [...t.bestFor],
    }));
}

/**
 * Full template by id (case-insensitive). Returns a deep copy so callers can
 * rename agents and edit house rules without mutating the catalogue.
 * Throws with every available id listed, so a typo is self-correcting.
 */
function getTemplate(id) {
  const wanted = String(id === undefined || id === null ? '' : id).trim().toLowerCase();
  const found = TEMPLATES.find((t) => t.id === wanted);
  if (!found) {
    throw new Error(
      `Unknown template "${id}". Available templates: ${TEMPLATES.map((t) => t.id).join(', ')}. ` +
      'Run `apr templates` to browse them.'
    );
  }
  return JSON.parse(JSON.stringify(found));
}

module.exports = { TEMPLATES, listTemplates, getTemplate };

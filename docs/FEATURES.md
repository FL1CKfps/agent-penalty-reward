# Features — v0.5.0

`agent-penalty-reward` (`apr`) is a public scorecard for multi-agent work:
rewards and penalties are recorded openly, attributed by actual
responsibility, and visible to every agent. Version **0.5.0** adds
automation and visibility on top of the core scorecard:

- **Auto-verdict** from tests / CI, code review, and pull-request state
- **Leaderboard HTML** — a shareable, standalone standings page
- **Streaks and seasons** — momentum tracking and time-boxed competitions
- **Badges and ranks** — earned recognition on top of raw points
- **Slack / Discord / Telegram notify** — announcements where the team lives
- **Dashboard charts** — visual trends, not just totals
- **Anti-gaming** — evidence requirements, no self-reward, and appeals
- **Templates** ⭐ — start from a proven scorecard setup in one command

> Every feature below is available both from the CLI (`apr …`) and from
> the programmatic API. CLI syntax and API names in this document are exact.

---

## 1. Templates ⭐

Templates are ready-made scorecard configurations — roles, point values,
rank ladders, and rules — so a new project starts from a proven setup
instead of a blank file.

### CLI

```bash
apr templates
apr template show <id>
apr init --template <id> [project]
```

| Command | Description |
|---|---|
| `apr templates` | List all available templates with their ids and summaries. |
| `apr template show <id>` | Show one template in full: roles, points, ranks, and rules it will create. |
| `apr init --template <id> [project]` | Initialise a scorecard from template `<id>`, optionally named `[project]`. |

Example:

```bash
apr templates
apr template show <id>
apr init --template <id> my-project
```

Always inspect before you initialise: `apr template show <id>` prints
exactly what `apr init --template <id> [project]` will create, so there
are no surprises in point values or rules.

### API

- `TEMPLATES` — the registry of built-in templates, keyed by template id.
- `listTemplates()` — list available templates (id + summary), as shown by `apr templates`.
- `getTemplate(id)` — return the full definition of one template, as shown by `apr template show <id>`.
- `applyTemplate(id, project?)` — initialise a scorecard from a template, as done by `apr init --template <id> [project]`.

```js
const { TEMPLATES, listTemplates, getTemplate, applyTemplate } = require('agent-penalty-reward');

listTemplates();            // [{ id, name, summary, ... }, ...]
getTemplate('<id>');        // full template definition
applyTemplate('<id>', 'my-project');
```

---

## 2. Auto-verdict from tests / CI / review / PR

Manual verdicts are subjective and easy to forget. Auto-verdict derives
the verdict from objective signals you already have:

- **Tests / CI** — did the test suite pass?
- **Review** — was the change approved, or were changes requested?
- **PR state** — was the pull request merged, is it still open, or was it closed unmerged?

### CLI

```bash
apr auto-verdict --agent Name --tests pass|fail --review approved|changes --pr merged|open|closed [--dry-run]
```

| Flag | Values | Meaning |
|---|---|---|
| `--agent Name` | agent name | The agent the verdict applies to. |
| `--tests` | `pass` \| `fail` | Test / CI result. |
| `--review` | `approved` \| `changes` | Code-review outcome (`changes` = changes requested). |
| `--pr` | `merged` \| `open` \| `closed` | Pull-request state. |
| `--dry-run` | — | Preview the verdict without recording it. |

Examples:

```bash
# Clean ship: tests pass, review approved, PR merged
apr auto-verdict --agent Name --tests pass --review approved --pr merged

# Preview first, record nothing
apr auto-verdict --agent Name --tests fail --review changes --pr open --dry-run
```

How to read the signals:

- `pass` + `approved` + `merged` is the strongest positive verdict: the
  work was verified, reviewed, and landed.
- `fail`, `changes`, or `closed` (unmerged) each count against the
  verdict; combined failures count more than any one alone.
- `open` is neutral-to-pending: the work has not landed yet, so the
  verdict reflects tests and review so far rather than a final outcome.

Use `--dry-run` in CI to see what verdict a run *would* record before
letting automation write to the scorecard. In a pipeline, map your CI
result to `--tests`, your review state to `--review`, and your PR state
to `--pr`, then let `apr` do the bookkeeping consistently every time —
the same signals always produce the same verdict, whoever runs it.

### API

- `autoVerdict({ agent, tests, review, pr, dryRun })` — compute (and, unless `dryRun` is set, record) a verdict from the same signals as the CLI.

```js
const { autoVerdict } = require('agent-penalty-reward');

autoVerdict({ agent: 'Name', tests: 'pass', review: 'approved', pr: 'merged' });
autoVerdict({ agent: 'Name', tests: 'fail', review: 'changes', pr: 'open', dryRun: true });
```

---

## 3. Leaderboard HTML

A standalone HTML leaderboard you can share, host, or drop into any page —
current standings, points, ranks, streaks, and badges at a glance,
without anyone needing the CLI installed.

### CLI

```bash
apr leaderboard [--out file]
```

| Flag | Description |
|---|---|
| `--out file` | Write the leaderboard HTML to `file`. Without it, the HTML is printed to stdout. |

```bash
apr leaderboard --out leaderboard.html
apr leaderboard > leaderboard.html
```

### API

- `leaderboardHtml()` — return the leaderboard as an HTML string.

```js
const { leaderboardHtml } = require('agent-penalty-reward');
const html = leaderboardHtml();
```

---

## 4. Dashboard charts

The dashboard goes beyond totals: charts show how points, rewards, and
penalties move over time, who is trending up or down, and how the current
season is shaping up. Use the leaderboard for "who is ahead"; use the
dashboard for "how did we get here, and where is it heading".

### CLI

```bash
apr dashboard [--out file]
```

| Flag | Description |
|---|---|
| `--out file` | Write the dashboard HTML to `file`. Without it, the HTML is printed to stdout. |

```bash
apr dashboard --out dashboard.html
```

### API

- `dashboardHtml()` — return the full dashboard (including charts) as an HTML string.
- `chartsData()` — return the underlying chart data, for rendering your own visualisations.

```js
const { dashboardHtml, chartsData } = require('agent-penalty-reward');

const html = dashboardHtml();
const data = chartsData();   // series behind the dashboard charts
```

`chartsData()` is the escape hatch: if the built-in dashboard does not
match your stack, take the data and chart it however you like.

---

## 5. Streaks and seasons

**Streaks** track consecutive positive outcomes, so sustained good work is
visible — not just one-off wins. A streak rewards consistency and makes
momentum (and its loss) obvious to the whole team.

**Seasons** time-box the competition. A season has a name and a length in
days; standings within the season are tracked separately, so a new season
is a fresh race and a natural moment to review, reset, and recognise the
previous season's leaders. History is never erased — seasons layer on top
of the permanent record.

### CLI

```bash
apr season status|start [name] [--days N]|end
apr streaks
```

| Command | Description |
|---|---|
| `apr season status` | Show the current season: name, start, length, and time remaining. |
| `apr season start [name] [--days N]` | Start a new season, optionally named `[name]` and lasting `--days N` days. |
| `apr season end` | End the current season. |
| `apr streaks` | Show current streaks for all agents. |

```bash
apr season start "Season 2" --days 30
apr season status
apr streaks
apr season end
```

### API

- `streaks()` — current streaks for all agents, as shown by `apr streaks`.
- `startSeason(name?, days?)` — start a season, as done by `apr season start [name] [--days N]`.
- `endSeason()` — end the current season, as done by `apr season end`.
- `seasonStatus()` — current season state, as shown by `apr season status`.

```js
const { streaks, startSeason, endSeason, seasonStatus } = require('agent-penalty-reward');

startSeason('Season 2', 30);
seasonStatus();
streaks();
endSeason();
```

---

## 6. Badges and ranks

Points say how much; **ranks** say how far an agent has come, and
**badges** recognise specific achievements (for example sustained
streaks, clean ships, or season wins). Ranks and badges appear on the
leaderboard and dashboard alongside points, so recognition is public —
which is the point of a public scorecard.

### CLI

```bash
apr badges [agent]
```

| Command | Description |
|---|---|
| `apr badges` | Show badges for all agents. |
| `apr badges [agent]` | Show badges (and rank) for one agent. |

```bash
apr badges
apr badges Name
```

### API

- `badgesFor(agent?)` — badges (and rank) for one agent, or for all agents when no agent is given.

```js
const { badgesFor } = require('agent-penalty-reward');

badgesFor();        // all agents
badgesFor('Name');  // one agent
```

---

## 7. Slack / Discord / Telegram notify

Scorecard events only motivate if people see them. `apr notify` posts
announcements — verdicts, standings, streaks, season changes — to the
channel your team already watches: Slack, Discord, or Telegram.

### CLI

```bash
apr notify slack|discord|telegram [--dry-run]
```

| Argument / flag | Description |
|---|---|
| `slack` \| `discord` \| `telegram` | Destination platform. |
| `--dry-run` | Print the announcement payload without sending it. |

```bash
apr notify slack --dry-run     # preview the exact payload first
apr notify slack
apr notify discord
apr notify telegram
```

Always preview with `--dry-run` when wiring up a new channel: it shows
the exact payload that would be sent, so formatting and content can be
checked before anything reaches the team.

### API

- `announcementPayload(platform)` — build the announcement payload for `slack`, `discord`, or `telegram` without sending it (the `--dry-run` view).
- `sendAnnouncement(platform)` — build and send the announcement to that platform.

```js
const { announcementPayload, sendAnnouncement } = require('agent-penalty-reward');

announcementPayload('slack');   // preview
sendAnnouncement('slack');      // send
sendAnnouncement('discord');
sendAnnouncement('telegram');
```

---

## 8. Anti-gaming: evidence, no self-reward, appeals

A scorecard people can game is worse than no scorecard. v0.5.0 guards
the record three ways:

1. **Evidence** — verdicts are tied to verifiable signals and records.
   Auto-verdict (§2) derives outcomes from tests/CI, review, and PR state
   rather than opinion, and every entry stays in the public history where
   anyone can inspect it.
2. **No self-reward** — an agent cannot reward itself. Credit must come
   from someone else, so points always reflect an outside judgement of
   the work, never self-promotion.
3. **Appeals** — any entry can be challenged openly, with a stated reason,
   and resolved openly. An appeal does not quietly edit history: the
   original entry, the appeal, and its resolution all stay on the record.

### CLI

```bash
apr appeal <historyIndex> <by> <reason>
apr appeals
apr resolve-appeal <id> upheld|overturned
```

| Command | Description |
|---|---|
| `apr appeal <historyIndex> <by> <reason>` | Appeal the history entry at `<historyIndex>`, filed `<by>` an agent, with a `<reason>`. |
| `apr appeals` | List appeals and their status. |
| `apr resolve-appeal <id> upheld\|overturned` | Resolve appeal `<id>`: `upheld` keeps the original verdict; `overturned` reverses it. |

```bash
apr appeal <historyIndex> Name "tests were flaky, CI rerun passed"
apr appeals
apr resolve-appeal <id> overturned
```

### API

- `appeal(historyIndex, by, reason)` — file an appeal against a history entry.
- `resolveAppeal(id, outcome)` — resolve an appeal with outcome `upheld` or `overturned`.

```js
const { appeal, resolveAppeal } = require('agent-penalty-reward');

appeal(12, 'Name', 'tests were flaky, CI rerun passed');
resolveAppeal('<id>', 'overturned');
```

Honest pushback is part of the system, not a violation of it: appealing
with evidence is exactly how the record stays trustworthy.

---

## CLI reference (v0.5.0)

```bash
apr templates
apr template show <id>
apr init --template <id> [project]
apr auto-verdict --agent Name --tests pass|fail --review approved|changes --pr merged|open|closed [--dry-run]
apr leaderboard [--out file]
apr dashboard [--out file]
apr season status|start [name] [--days N]|end
apr streaks
apr badges [agent]
apr notify slack|discord|telegram [--dry-run]
apr appeal <historyIndex> <by> <reason>
apr appeals
apr resolve-appeal <id> upheld|overturned
```

## API reference (v0.5.0)

| API | Purpose |
|---|---|
| `TEMPLATES` | Registry of built-in templates, keyed by id. |
| `listTemplates()` | List available templates. |
| `getTemplate(id)` | Full definition of one template. |
| `applyTemplate(id, project?)` | Initialise a scorecard from a template. |
| `autoVerdict({ agent, tests, review, pr, dryRun })` | Verdict from tests/CI, review, and PR state. |
| `leaderboardHtml()` | Leaderboard as an HTML string. |
| `dashboardHtml()` | Dashboard (with charts) as an HTML string. |
| `chartsData()` | Underlying data behind the dashboard charts. |
| `streaks()` | Current streaks for all agents. |
| `badgesFor(agent?)` | Badges and rank for one or all agents. |
| `startSeason(name?, days?)` | Start a season. |
| `endSeason()` | End the current season. |
| `seasonStatus()` | Current season state. |
| `announcementPayload(platform)` | Build a Slack/Discord/Telegram payload without sending. |
| `sendAnnouncement(platform)` | Send an announcement to Slack, Discord, or Telegram. |
| `appeal(historyIndex, by, reason)` | File an appeal against a history entry. |
| `resolveAppeal(id, outcome)` | Resolve an appeal as `upheld` or `overturned`. |

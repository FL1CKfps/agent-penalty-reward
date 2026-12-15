#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const lib = require('../src/index.js');
const pkg = require('../package.json');

const [, , cmd, ...args] = process.argv;
const dir = process.cwd();
const DEFAULT_AGENTS = ['Research', 'UI/UX', 'Audit', 'Coder', 'CEO'];

function needCard() {
  const card = lib.load(dir);
  if (!card) { console.error('No scorecard here. Run: apr init [project] [agent...]'); process.exit(1); }
  return card;
}

const HELP = `agent-penalty-reward (apr) v${pkg.version}
Points are money. Reward = promotion + raise. Penalty = demotion + pay cut.
Every promotion and demotion is announced in front of the whole company.
Two modes, same Director verdict:
  SOLO: one main agent tracks its own point card, title, debt, social standing.
  MULTI: main agent is CEO, tracks all agents, announcements in front of whole company.
Director is above both, never promoted/demoted; sole goal: impress the Director.

Usage:
  apr init --all [--mode solo|multi|auto] [project] [agent...]
                                         ONE COMMAND: scorecard + every tool + hooks + GitHub Action
  apr init [--mode solo|multi|auto] [--agent Name] [--director Name] [project] [agent...]
                                         solo = one main-agent point card; multi = CEO + company;
                                         auto = 0-1 agent solo, 2+ agents multi. Existing card: switches mode.
  apr mode [solo|multi|auto] [agent]     show or switch mode (balances/history preserved)
  apr verdict impressed|displeased [agent[,agent...]] <what impressed/displeased Director...>
                                         Director only says impressed/not; points maintained for you.
                                         Solo: agent optional. Multi: CEO allocates by attribution.
                                         flags: --dry-run (suggest only)  --points N (override)  --agent Name (explicit; new agent switches solo to multi)
  apr standings                          public scorecard, worst first, bottom named
  apr penalty <agent> [points] <reason...>  DEMOTE: pay cut + company announcement
  apr reward  <agent> [points] <reason...>  PROMOTE: raise + company announcement
  apr brief [agent]                      standings + personal debt/title brief for a spawn prompt
  apr history                            promotion/demotion log, oldest first
  apr director <name>                    name the Director (above CEO; never promoted/demoted)
  apr ceo <name>                         name the CEO (main agent; demotable like everyone)
  apr install <tool>                     all | muse | claude-code | antigravity | gemini | cursor | generic | github
  apr demo [--mode solo|multi|auto]      print demo story (auto = both modes; no files touched)
  apr pr-comment [--print]               post/update PR scorecard comment (CI; --print = body only)
  apr templates [category]               ⭐ 20 ready-made company templates (star feature)
  apr template show <id>                 template details: roster, rules, season, badges
  apr template apply <id>                apply template to this scorecard
  apr init --template <id> [project]     start from a template in one command
  apr auto-verdict --agent Name --tests pass|fail --review approved|changes --pr merged|open|closed [--dry-run]
                                         verdicts from tests/CI, review, PR signals
  apr leaderboard [--out file]           shareable HTML leaderboard (default agent-leaderboard.html)
  apr dashboard [--out file]             HTML dashboard with balance charts + history
  apr season status|start [name] [--days N]|end   streaks/seasons, champion, reset
  apr streaks                            promotion/demotion streaks per agent
  apr badges [agent]                     badges earned
  apr notify slack|discord|telegram [--dry-run] [--webhook URL]
                                         announcement webhook (env APR_SLACK_WEBHOOK etc.)
  apr appeal <historyIndex> <by> <reason...>   anti-gaming appeal
  apr appeals                            list appeals
  apr resolve-appeal <id> upheld|overturned
  apr watch [--events file] [--once]     AUTOMATIC: watch subagent/director events (JSONL,
                                         default .agent-penalty-reward/events.jsonl); points
                                         allocate themselves, no manual verdict needed
  apr pending                            subagent work awaiting the Director verdict
  apr director-input "<text>"            parse Director impressed/displeased chat, auto-allocate
  apr hook user-prompt|subagent-stop     hook entrypoints (stdin JSON); installed by init --all
  apr --help | --version

Examples:
  apr init --mode solo --all my-project Eight
  apr verdict displeased average work, not impressive
  apr init --mode auto my-project Eight          # solo; adding Research switches to multi
  apr init --all my-project Research UI/UX Audit Coder CEO
  apr verdict impressed "Coder C" founder/review and services components impressed me
  apr verdict displeased "UI/UX,Research" approved average hero
  apr verdict impressed Research --dry-run found the component
  apr penalty "UI/UX" 2 approved average hero, not Apple-level feel
  apr reward Research found the component that impressed
  apr penalty CEO relayed average work as clean
  apr brief "UI/UX"   # solo: apr brief needs no agent

Rules: shame intentional but never demotivation (numbered comeback path;
multi comeback work bottom first), points are salary, negative balance is debt,
one reward cancels one penalty, rewards only when Director is impressed,
fixing your own mistake pays nothing. Solo main agent and multi CEO included.`;

const SNIPPET = `
## Agent penalty/reward — promotions, demotions, and salary

MODES: read AGENT-SCORECARD.md mode first. SOLO = one main agent, own point card/title/debt/social standing with the Director, no company table. MULTI = main agent is CEO tracking all agents, standings worst-first in front of whole company. Adding a second agent switches solo to multi automatically, preserving balances/history. Workflow is identical otherwise: Director says impressed/displeased and what; points are maintained from the verdict.
Points are money. Every agent works for salary credits; balance = rewards - penalties; negative balance is DEBT.
Reward = PROMOTION + raise. Penalty = DEMOTION + pay cut. Average work earns nothing.
Every promotion and demotion is ANNOUNCED in front of the whole company (who, why, old title, new title, balance, full standings). No quiet edits, no private standings.
The Director is above the CEO: no promotions, demotions, balance, or rank. Every agent's sole goal is to impress the Director. The main agent is the CEO, allocates points by actual responsibility from the Director's verdict, and can be promoted and demoted too; a CEO in debt is a CEO on probation, announced publicly.
Read AGENT-SCORECARD.md before starting. Standings are worst-first: the bottom agent is named in front of everyone until they earn their way up. Shame is the mechanism, never demotivation: every demotion announces a numbered comeback path (exact promotions to zero and to the top, next earnable promotion), and comeback work is assigned bottom first. No hopeless language.
One reward cancels one penalty. Debt is paid only by impressing the Director. Fixing your own mistake pays nothing. Completing assigned work pays nothing.
Rewards only when the Director is impressed. Never self-award, never for effort or obedience.
Demotion has teeth: stricter brief, reduced discretion, approval authority revoked, work replaced not polished, claims re-audited — until the debt is paid.
Promotion has privileges: wider discretion, trusted verdicts, house-pattern status, lighter re-audit — lost on demotion.
Attribution by actual responsibility: who proposed / approved / built / relayed. Faithful execution of a bad plan is not the builder's demotion. Scope check first.
Include standings in every brief (multi: \`npx agent-penalty-reward brief <agent>\`; solo: \`npx agent-penalty-reward brief\`); every agent acknowledges title, balance, and debt in its log note/report. Solo main agent states social standing in every report.
Director only says impressed/displeased and what; points maintained from verdict: multi \`npx agent-penalty-reward verdict impressed|displeased <agent[,agent]> <reason>\`, solo agent optional \`npx agent-penalty-reward verdict displeased <reason>\` (--dry-run suggests, --points N overrides). Relay announcement to all agents in multi; state it plainly to Director in solo. Hooks auto-brief standings, watch subagent completions as pending work, and auto-allocate points from Director impressed/displeased input where installed; GitHub Action posts the PR scorecard comment. Manual verdict is an override only.
`;

const INSTALLERS = {
  muse: () => writeFile(path.join(dir, 'agent-penalty-reward-SKILL.md'),
    fs.readFileSync(path.join(__dirname, '..', 'templates', 'muse-skill.md'), 'utf8')),
  'claude-code': () => { appendFile(path.join(dir, 'CLAUDE.md'), SNIPPET); installClaudeHooks(); },
  antigravity: () => { appendFile(path.join(dir, 'GEMINI.md'), SNIPPET); appendFile(path.join(dir, 'AGENTS.md'), SNIPPET); },
  gemini: () => INSTALLERS.antigravity(),
  cursor: () => {
    fs.mkdirSync(path.join(dir, '.cursor', 'rules'), { recursive: true });
    writeFile(path.join(dir, '.cursor', 'rules', 'agent-penalty-reward.mdc'),
      fs.readFileSync(path.join(__dirname, '..', 'templates', 'cursor.mdc'), 'utf8'));
    installCursorHooks();
  },
  generic: () => { appendFile(path.join(dir, 'AGENTS.md'), SNIPPET); installGenericHooks(); },
  github: () => installGithub(),
};
INSTALLERS.agents = INSTALLERS.generic;
INSTALLERS.all = () => { for (const t of ['muse','claude-code','antigravity','cursor','generic','github']) INSTALLERS[t](); };

function mergeJson(file, mutate) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  let data = {};
  if (fs.existsSync(file)) { try { data = JSON.parse(fs.readFileSync(file,'utf8')); } catch(e) { throw new Error(`Cannot merge invalid JSON ${path.relative(dir,file)}: ${e.message}`); } }
  mutate(data);
  fs.writeFileSync(file, JSON.stringify(data,null,2)+'\n');
  console.log('updated', path.relative(dir,file));
}
function ensureHook(list, command, marker) {
  if (!list.some(h => JSON.stringify(h).includes(marker || 'agent-penalty-reward brief'))) list.push({ hooks: [{ type:'command', command }] });
}
function installClaudeHooks() {
  mergeJson(path.join(dir,'.claude','settings.json'), data => {
    data.hooks = data.hooks || {};
    data.hooks.SessionStart = data.hooks.SessionStart || [];
    if (!data.hooks.SessionStart.some(h=>JSON.stringify(h).includes('agent-penalty-reward brief')))
      data.hooks.SessionStart.push({ matcher:'startup|resume|clear|compact', hooks:[{type:'command',command:'npx --yes agent-penalty-reward brief 2>/dev/null || true'}]});
    data.hooks.UserPromptSubmit = data.hooks.UserPromptSubmit || [];
    ensureHook(data.hooks.UserPromptSubmit, 'npx --yes agent-penalty-reward brief 2>/dev/null || true');
    // Automatic points: Director impressed/displeased chat allocates itself.
    ensureHook(data.hooks.UserPromptSubmit, 'npx --yes agent-penalty-reward hook user-prompt 2>/dev/null || true', 'hook user-prompt');
    // Automatic watching: every subagent completion becomes pending work.
    data.hooks.SubagentStop = data.hooks.SubagentStop || [];
    ensureHook(data.hooks.SubagentStop, 'npx --yes agent-penalty-reward hook subagent-stop 2>/dev/null || true', 'hook subagent-stop');
  });
}
function installCursorHooks() {
  mergeJson(path.join(dir,'.cursor','hooks.json'), data => {
    data.version = data.version || 1; data.hooks = data.hooks || {};
    for (const ev of ['sessionStart','beforeSubmitPrompt']) {
      data.hooks[ev] = data.hooks[ev] || [];
      if (!data.hooks[ev].some(h=>JSON.stringify(h).includes('agent-penalty-reward brief')))
        data.hooks[ev].push({ command:'npx --yes agent-penalty-reward brief' });
      if (ev === 'beforeSubmitPrompt' && !data.hooks[ev].some(h=>JSON.stringify(h).includes('hook user-prompt')))
        data.hooks[ev].push({ command:'npx --yes agent-penalty-reward hook user-prompt' });
    }
  });
}
function installGenericHooks() {
  const file = path.join(dir,'.agent-penalty-reward','brief.sh');
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,'#!/bin/sh\n# Auto-brief: wire into your tool session-start / pre-prompt hook.\nexec npx --yes agent-penalty-reward brief "$@"\n',{mode:0o755});
  console.log('wrote',path.relative(dir,file));
  const watchFile = path.join(dir,'.agent-penalty-reward','watch.sh');
  fs.writeFileSync(watchFile,'#!/bin/sh\n# Automatic points: append subagent/director events to events.jsonl, or pipe hook JSON:\n#   echo \'{"type":"subagent-completed","agent":"Coder","summary":"..."}\' >> .agent-penalty-reward/events.jsonl\n#   apr watch            # main agent watches; Director impressed/displeased chat auto-allocates\nexec npx --yes agent-penalty-reward watch "$@"\n',{mode:0o755});
  console.log('wrote',path.relative(dir,watchFile));
}
function installGithub() {
  const wf = path.join(dir,'.github','workflows','agent-scorecard.yml');
  fs.mkdirSync(path.dirname(wf),{recursive:true});
  fs.writeFileSync(wf, fs.readFileSync(path.join(__dirname,'..','templates','github-action.yml'),'utf8'));
  console.log('wrote',path.relative(dir,wf));
}

function writeFile(file, content) { fs.writeFileSync(file, content); console.log('wrote', path.relative(dir, file)); }
function appendFile(file, content) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes('Agent penalty/reward — promotions')) {
    console.log('already installed in', path.relative(dir, file)); return;
  }
  fs.appendFileSync(file, content); console.log('updated', path.relative(dir, file));
}

function parseFlags(args, valueFlags) {
  const flags = {}; const clean = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const eq = a.match(/^--([a-z-]+)=(.*)$/);
    if (eq && valueFlags.includes(eq[1])) { flags[eq[1]] = eq[2]; continue; }
    if (a.startsWith('--') && valueFlags.includes(a.slice(2))) { flags[a.slice(2)] = args[++i]; continue; }
    if (a === '--all') { flags.all = true; continue; }
    if (a === '--dry-run') { flags.dryRun = true; continue; }
    clean.push(a);
  }
  return { flags, clean };
}
function isKnownAgent(card, token) {
  if (!token) return false;
  return token.split(',').every(n => card.agents[n.trim()] || /^(ceo|main agent)$/i.test(n.trim()));
}
function resolveAgentToken(card, token) {
  if (/^(ceo|main agent)$/i.test(token.trim())) return lib.mainAgentName(card);
  return token.split(',').map(n => /^(ceo|main agent)$/i.test(n.trim()) ? lib.mainAgentName(card) : n.trim()).join(',');
}
function parseEntry(args) {
  const [agent, ...rest] = args;
  let points = 1;
  if (rest.length > 1 && /^\d+$/.test(rest[0])) points = parseInt(rest.shift(), 10);
  return { agent, points, reason: rest.join(' ') };
}

try {
switch (cmd) {
  case undefined:
  case '--help':
  case '-h':
  case 'help':
    console.log(HELP); break;
  case '--version':
  case '-v':
  case 'version':
    console.log(pkg.version); break;
  case 'history': {
    const lines = lib.history(needCard());
    console.log(lines.length ? lines.join('\n') : 'No promotions or demotions yet. Everyone is clean, nobody is impressive, nobody has earned a thing.');
    break;
  }
  case 'init': {
    const { flags, clean } = parseFlags(args, ['mode','agent','director','template']);
    const all = !!flags.all;
    const requestedMode = flags.mode ? lib.normalizeMode(flags.mode) : null;
    let card = lib.load(dir);
    if (card && !all && !requestedMode && !flags.agent && !flags.director && !flags.template) { console.error('Scorecard already exists here. Use apr init --all to add tools, or apr mode solo|multi|auto to switch mode.'); process.exit(1); }
    if (!card) {
      const [project, ...agents] = clean;
      let mode = requestedMode || 'multi';
      if (mode === 'auto') mode = lib.detectMode(flags.agent ? [flags.agent, ...agents] : agents);
      const roster = agents.length ? agents : (mode === 'solo' ? [flags.agent || 'Main Agent'] : DEFAULT_AGENTS);
      card = lib.emptyScorecard(project, flags.director, { mode: flags.template ? undefined : mode, agents: flags.template ? [] : roster, agent: flags.agent || roster[0], template: flags.template });
      lib.save(dir, card);
    } else {
      if (flags.director) lib.setDirector(card, flags.director);
      if (flags.template) lib.applyTemplate(card, flags.template);
      if (requestedMode) lib.setMode(card, requestedMode, flags.agent || clean[1] || clean[0]);
      else if (flags.agent) lib.setMode(card, lib.modeOf(card), flags.agent);
      lib.save(dir, card);
    }
    if (all) INSTALLERS.all();
    console.log(lib.toMarkdown(card));
    console.log(`Mode: ${lib.modeOf(card)}${lib.modeOf(card) === 'solo' ? ` — main agent ${lib.mainAgentName(card)}, own point card` : ' — CEO tracks all agents'}.`);
    if (all) console.log('One-command install complete: scorecard + Muse + Claude Code (+hooks) + Antigravity/Gemini + Cursor (+hooks) + AGENTS.md + GitHub Action PR scorecard.');
    break;
  }
  case 'mode': {
    const card = needCard();
    if (!args[0]) { console.log(`Mode: ${lib.modeOf(card)}${lib.modeOf(card) === 'solo' ? ` — main agent ${lib.mainAgentName(card)}` : ` — CEO ${lib.mainAgentName(card)} tracks ${Object.keys(card.agents).length} agents`}`); console.log(lib.brief(card)); break; }
    lib.setMode(card, args[0], args.slice(1).join(' ') || undefined);
    lib.save(dir, card);
    console.log(`Mode switched: ${lib.modeOf(card)}. Balances and history preserved.`);
    console.log(lib.brief(card));
    break;
  }
  case 'verdict': {
    const { flags, clean } = parseFlags(args, ['points','agent']);
    const dryRun = !!flags.dryRun;
    const points = flags.points === undefined ? undefined : Number(flags.points);
    const [verdict, ...rest] = clean;
    const card = needCard();
    let agent, reasonParts;
    if (flags.agent) {
      agent = resolveAgentToken(card, flags.agent); reasonParts = rest;
    } else if (lib.modeOf(card) === 'solo' && rest.length && !isKnownAgent(card, rest[0]) && !rest[0].includes(',')) {
      agent = lib.mainAgentName(card); reasonParts = rest;
    } else {
      agent = rest[0] ? resolveAgentToken(card, rest[0]) : undefined; reasonParts = rest.slice(1);
    }
    if (!verdict || !reasonParts.length || (lib.modeOf(card) === 'multi' && !agent)) { console.error('Usage: apr verdict impressed|displeased [agent[,agent...]] <what impressed/displeased the Director...> [--dry-run] [--points N]  (agent optional in solo mode)'); process.exit(1); }
    const result = lib.applyVerdict(card, verdict, agent, reasonParts.join(' '), { dryRun, points });
    if (dryRun) {
      console.log(`${lib.modeOf(card) === 'solo' ? 'SOLO' : 'CEO'} SUGGESTED ALLOCATION (dry run, nothing recorded):`);
      result.allocations.forEach(a=>console.log('- '+a.explanation));
    } else {
      lib.save(dir, card);
      console.log(result.announcements.join('\n\n'));
    }
    break;
  }
  case 'demo': {
    const { flags } = parseFlags(args, ['mode']);
    const demoMode = flags.mode ? lib.normalizeMode(flags.mode) : 'multi';
    const runSolo = () => {
      const card = lib.emptyScorecard('demo-solo','Director',{mode:'solo',agent:'Eight'});
      console.log('DEMO STORY — SOLO MODE, no files touched. Director only says impressed/displeased; main agent maintains own point card.\n');
      console.log(lib.applyVerdict(card,'displeased',null,'average work, relayed as clean').announcements.join('\n\n'));
      console.log('\n'+lib.applyVerdict(card,'impressed',null,'amazing recovery, components impressed me').announcements.join('\n\n'));
      console.log('\n'+lib.brief(card));
    };
    const runMulti = () => {
      const card = lib.emptyScorecard('demo-company','Director');
      ['Research','UI/UX','Audit','Coder C','CEO'].forEach(a=>lib.ensureAgent(card,a));
      console.log('DEMO STORY — MULTI MODE, no files touched. Director only says impressed/displeased; CEO maintains points.\n');
      console.log(lib.applyVerdict(card,'displeased','UI/UX,Research','approved average hero, reused settled patterns').announcements.join('\n\n'));
      console.log('\n'+lib.applyVerdict(card,'impressed','Coder C','founder/review and services components impressed me').announcements.join('\n\n'));
      console.log('\n'+lib.applyVerdict(card,'displeased','CEO','relayed average work as clean').announcements.join('\n\n'));
      console.log('\n'+lib.brief(card,'UI/UX'));
    };
    if (demoMode === 'solo') runSolo();
    else if (demoMode === 'auto') { runSolo(); console.log('\n'); runMulti(); }
    else runMulti();
    break;
  }
  case 'pr-comment': {
    const body = lib.prCommentBody(needCard());
    if (args.includes('--print')) { console.log(body); break; }
    const token = process.env.GITHUB_TOKEN, repo = process.env.GITHUB_REPOSITORY;
    let pr = process.env.PR_NUMBER;
    if (!pr && process.env.GITHUB_EVENT_PATH && fs.existsSync(process.env.GITHUB_EVENT_PATH)) {
      try { const ev=JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')); pr = ev.pull_request && ev.pull_request.number; } catch(e) {}
    }
    if (!token || !repo || !pr) { console.error('pr-comment needs GITHUB_TOKEN, GITHUB_REPOSITORY, PR_NUMBER (or GITHUB_EVENT_PATH). Use --print for body only.'); process.exit(1); }
    (async () => {
      const headers={Authorization:`Bearer ${token}`,Accept:'application/vnd.github+json','Content-Type':'application/json','User-Agent':'agent-penalty-reward'};
      const base=`https://api.github.com/repos/${repo}/issues/${pr}/comments`;
      const list=await fetch(base+'?per_page=100',{headers});
      if(!list.ok) throw new Error(`GitHub list comments ${list.status}: ${await list.text()}`);
      const existing=(await list.json()).find(c=>c.body && c.body.includes('agent-penalty-reward:scorecard'));
      const res=existing
        ? await fetch(`https://api.github.com/repos/${repo}/issues/comments/${existing.id}`,{method:'PATCH',headers,body:JSON.stringify({body})})
        : await fetch(base,{method:'POST',headers,body:JSON.stringify({body})});
      if(!res.ok) throw new Error(`GitHub ${existing?'update':'create'} comment ${res.status}: ${await res.text()}`);
      console.log(existing?'Updated PR scorecard comment.':'Posted PR scorecard comment.');
    })().catch(e=>{console.error(`apr: ${e.message}`);process.exit(1);});
    break;
  }
  case 'standings': console.log(lib.toMarkdown(needCard())); break;
  case 'penalty':
  case 'reward': {
    const card = needCard();
    const pf = parseFlags(args, ['agent']);
    let { agent, points, reason } = parseEntry(pf.clean);
    if (pf.flags.agent) { agent = resolveAgentToken(card, pf.flags.agent); const e = parseEntry([agent, ...pf.clean]); points = e.points; reason = e.reason; }
    if (lib.modeOf(card) === 'solo' && agent && !isKnownAgent(card, agent)) {
      const soloArgs = pf.clean;
      agent = lib.mainAgentName(card);
      points = /^\d+$/.test(soloArgs[0]) && soloArgs.length > 1 ? parseInt(soloArgs[0], 10) : 1;
      reason = (/^\d+$/.test(soloArgs[0]) && soloArgs.length > 1 ? soloArgs.slice(1) : soloArgs).join(' ');
    } else if (agent) agent = resolveAgentToken(card, agent);
    if (!agent || !reason) { console.error(`Usage: apr ${cmd} [agent] [points] <reason...>  (agent optional in solo mode)`); process.exit(1); }
    (cmd === 'penalty' ? lib.addPenalty : lib.addReward)(card, agent, reason, undefined, points);
    lib.save(dir, card);
    console.log(card.lastAnnouncement);
    break;
  }
  case 'brief': console.log(lib.brief(needCard(), args[0])); break;
  case 'director': {
    if (!args[0]) { console.error('Usage: apr director <name>'); process.exit(1); }
    const card = needCard();
    lib.setDirector(card, args.join(' '));
    lib.save(dir, card);
    console.log(`Director named: ${args.join(' ')}. Above the CEO, never promoted or demoted. Every agent's sole goal is to impress the Director.`);
    console.log(lib.brief(card));
    break;
  }
  case 'ceo': {
    if (!args[0]) { console.error('Usage: apr ceo <name>'); process.exit(1); }
    const card = needCard();
    lib.setCeo(card, args.join(' '));
    lib.save(dir, card);
    console.log(lib.modeOf(card) === 'solo' ? `Main agent named: ${args.join(' ')}. Solo point card updated.` : `CEO named: ${args.join(' ')}. The CEO is on the table and demotable like everyone else.`);
    console.log(lib.brief(card, args.join(' ')));
    break;
  }
  case 'install': {
    const { flags, clean } = parseFlags(args, ['mode','agent','director']);
    const tool = (clean[0] || 'generic').toLowerCase();
    if (!INSTALLERS[tool]) { console.error('Tools: all, muse, claude-code, antigravity, gemini, cursor, generic, github'); process.exit(1); }
    INSTALLERS[tool]();
    let card = lib.load(dir);
    if (!card) {
      let mode = flags.mode ? lib.normalizeMode(flags.mode) : 'auto';
      if (mode === 'auto') mode = 'solo';
      card = lib.emptyScorecard(path.basename(dir), flags.director, { mode, agents: mode === 'solo' ? [flags.agent || 'Main Agent'] : DEFAULT_AGENTS, agent: flags.agent });
      lib.save(dir, card);
      console.log(`initialised scorecard (${mode} mode)`);
    } else if (flags.mode || flags.agent || flags.director) {
      if (flags.director) lib.setDirector(card, flags.director);
      if (flags.mode) lib.setMode(card, flags.mode, flags.agent);
      lib.save(dir, card);
    }
    break;
  }

  case 'templates': {
    const list = lib.listTemplates(args[0]);
    console.log(`⭐ ${list.length} templates — start a whole company in one command: apr init --template <id> [project]\n`);
    for (const t of list) console.log(`${t.id.padEnd(28)} ${t.name} (${t.category}, ${t.mode}) — ${t.tagline}`);
    break;
  }
  case 'template': {
    if (args[0] === 'show' && args[1]) { const t = lib.getTemplate(args[1]);
      console.log(`${t.name} (${t.id}) — ${t.tagline}\n${t.description}\nMode: ${t.mode} · Season: ${t.seasonDays} days · Director: ${t.directorTitle}`);
      console.log('Roster:'); t.agents.forEach(a=>console.log(`  - ${a.name} (${a.role}) ${a.focus||''}`));
      console.log('House rules:'); (t.houseRules||[]).forEach(r=>console.log('  - '+r));
      console.log('Badges: '+(t.badges||[]).join(', ')); break; }
    if (args[0] === 'apply' && args[1]) { const card = needCard(); lib.applyTemplate(card, args[1]); lib.save(dir, card);
      console.log(`Template applied: ${card.template.name}.`); console.log(lib.brief(card)); break; }
    console.error('Usage: apr template show <id> | apr template apply <id>'); process.exit(1);
  }
  case 'auto-verdict': {
    const { flags } = parseFlags(args, ['agent','tests','review','pr','coverage']);
    const card = needCard();
    const r = lib.autoVerdict(card, { agent: flags.agent, tests: flags.tests, review: flags.review, pr: flags.pr,
      coverageDelta: flags.coverage === undefined ? undefined : Number(flags.coverage) }, { dryRun: !!flags.dryRun });
    if (!flags.dryRun && r.type !== 'none') lib.save(dir, card);
    console.log(r.announcements.join('\n\n')); break;
  }
  case 'leaderboard':
  case 'dashboard': {
    const { flags } = parseFlags(args, ['out']);
    const card = needCard();
    const out = flags.out || (cmd === 'dashboard' ? 'agent-dashboard.html' : 'agent-leaderboard.html');
    fs.writeFileSync(path.join(dir, out), cmd === 'dashboard' ? lib.dashboardHtml(card) : lib.leaderboardHtml(card));
    console.log(`Wrote ${out} — open or share it anywhere.`); break;
  }
  case 'season': {
    const card = needCard(); const { flags, clean } = parseFlags(args.slice(1), ['days']);
    if (!args[0] || args[0] === 'status') console.log(lib.seasonStatus(card).message);
    else if (args[0] === 'start') { lib.startSeason(card, { name: clean.join(' ') || undefined, lengthDays: flags.days ? Number(flags.days) : undefined }); lib.save(dir, card); console.log(lib.seasonStatus(card).message); }
    else if (args[0] === 'end') { const a = lib.endSeason(card); lib.save(dir, card); console.log(a.message); }
    else { console.error('Usage: apr season status|start [name] [--days N]|end'); process.exit(1); }
    break;
  }
  case 'streaks': {
    const st = lib.streaks(needCard());
    Object.values(st).forEach(x=>console.log(`${x.name}: current ${x.current} ${x.kind} streak · best promotion streak ${x.bestRewardStreak} · worst demotion streak ${x.worstPenaltyStreak}`));
    break;
  }
  case 'badges': {
    const card = needCard();
    const names = args[0] ? [args.join(' ')] : Object.keys(card.agents);
    names.forEach(n=>console.log(`${n}: ${lib.badgesFor(card, n).map(b=>b.name).join(', ') || 'no badges yet'}`));
    break;
  }
  case 'notify': {
    const { flags, clean } = parseFlags(args, ['webhook']);
    const platform = (clean[0] || '').toLowerCase(); const card = needCard();
    if (flags.dryRun) { console.log(JSON.stringify(lib.announcementPayload(card, platform, card.history[card.history.length-1]), null, 2)); break; }
    const url = flags.webhook || process.env[`APR_${platform.toUpperCase()}_WEBHOOK`];
    lib.sendAnnouncement(card, platform, url).then(()=>console.log(`Announcement sent to ${platform}.`))
      .catch(e=>{ console.error(`apr: ${e.message}`); process.exit(1); });
    break;
  }
  case 'appeal': {
    const card = needCard(); const a = lib.appeal(card, Number(args[0]), args[1], args.slice(2).join(' '));
    lib.save(dir, card); console.log(`Appeal #${a.id} opened for ${a.agent} (${a.type}) by ${a.by}: ${a.reason}`); break;
  }
  case 'appeals': {
    const card = needCard();
    console.log((card.appeals||[]).length ? card.appeals.map(a=>`#${a.id} [${a.status}] ${a.agent} ${a.type} — appealed by ${a.by}: ${a.reason}`).join('\n') : 'No appeals.');
    break;
  }
  case 'resolve-appeal': {
    const card = needCard(); const a = lib.resolveAppeal(card, args[0], args[1]);
    lib.save(dir, card); console.log(`Appeal #${a.id} ${a.status}.${a.status==='overturned' ? ` Entry reversed; ${a.agent} balance now ${a.reversedBalance}.` : ''}`);
    break;
  }

  case 'pending': {
    console.log(lib.watchStatus(needCard()).message);
    lib.pendingWork(needCard()).forEach(x=>console.log(`- ${x.agent} [${x.status}] ${x.summary} (${x.at})`));
    break;
  }
  case 'director-input': {
    const card = needCard();
    const r = lib.processDirectorInput(card, args.join(' '));
    if (r.matched) { lib.save(dir, card); console.log(r.message); console.log(r.announcements.join('\n\n')); }
    else console.log(r.message);
    break;
  }
  case 'hook': {
    // Hook entrypoints never break the host tool: no scorecard / bad stdin = silent exit 0.
    let raw = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', d => { raw += d; });
    process.stdin.on('end', () => {
      try {
        const card = lib.load(dir); if (!card) return;
        let payload = {}; try { payload = JSON.parse(raw || '{}'); } catch(e) { payload = { prompt: raw }; }
        if (args[0] === 'user-prompt') {
          const text = payload.prompt || payload.text || payload.message || payload.user_prompt || '';
          const r = lib.processWatchEvent(card, { type: 'director-input', text, id: payload.id || payload.event_id });
          if (r.matched) { lib.save(dir, card); console.log(r.message); console.log(r.announcements.join('\n\n')); }
        } else if (args[0] === 'subagent-stop') {
          const agent = payload.agent || payload.name || payload.agent_type || payload.agentType || payload.subagent_type || payload.subagentType || payload.agent_id || 'Subagent';
          const r = lib.recordSubagentEvent(card, { id: payload.id || payload.agent_id || payload.session_id,
            agent, status: payload.status || 'completed',
            summary: payload.summary || payload.last_assistant_message || payload.result || payload.task || 'subagent work' });
          if (!r.duplicate) { lib.save(dir, card); console.log(r.message); }
        }
      } catch(e) { /* hooks stay silent on error */ }
    });
    break;
  }
  case 'watch': {
    const { flags } = parseFlags(args, ['events']);
    const eventsFile = path.resolve(dir, flags.events || path.join('.agent-penalty-reward', 'events.jsonl'));
    fs.mkdirSync(path.dirname(eventsFile), { recursive: true });
    if (!fs.existsSync(eventsFile)) fs.writeFileSync(eventsFile, '');
    let offset = 0;
    const drain = () => {
      const size = fs.statSync(eventsFile).size;
      if (size < offset) offset = 0; // truncated/rotated
      if (size === offset) return;
      const fd = fs.openSync(eventsFile, 'r');
      const buf = Buffer.alloc(size - offset);
      fs.readSync(fd, buf, 0, buf.length, offset); fs.closeSync(fd);
      offset = size;
      for (const line of buf.toString('utf8').split('\n')) {
        if (!line.trim()) continue;
        let ev; try { ev = JSON.parse(line); } catch(e) { console.error(`apr watch: skipping bad JSON line: ${line.slice(0,80)}`); continue; }
        const card = needCard();
        const r = lib.processWatchEvent(card, ev);
        if (r.duplicate) continue;
        lib.save(dir, card);
        if (r.message) console.log(r.message);
        if (r.announcements && r.announcements.length) console.log(r.announcements.join('\n\n'));
      }
    };
    drain();
    if (args.includes('--once')) { console.log(lib.watchStatus(needCard()).message); break; }
    console.log(`apr watch: main agent watching ${path.relative(dir, eventsFile)} — subagent completions become pending, Director impressed/displeased input auto-allocates points. Ctrl-C to stop.`);
    fs.watch(eventsFile, () => { try { drain(); } catch(e) { console.error(`apr watch: ${e.message}`); } });
    setInterval(() => { try { drain(); } catch(e) {} }, 2000); // poll fallback where fs.watch is unreliable
    break;
  }
  default:
    console.error(`Unknown command: ${cmd}\n`);
    console.error(HELP);
    process.exit(1);
}
} catch (e) {
  console.error(`apr: ${e.message}`);
  process.exit(1);
}

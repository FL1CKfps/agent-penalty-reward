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
The Director is above the CEO, never promoted/demoted; sole goal: impress the Director.
The main agent is the CEO, allocates points by attribution, and can be demoted too.

Usage:
  apr init --all [project] [agent...]    ONE COMMAND: scorecard + every tool + hooks + GitHub Action
  apr init [project] [agent...]          create .agent-scorecard.json + AGENT-SCORECARD.md
  apr verdict impressed|displeased <agent[,agent...]> <what impressed/displeased Director...>
                                         Director only says impressed/not; CEO allocates + maintains points
                                         flags: --dry-run (suggest only)  --points N (CEO override)
  apr standings                          public scorecard, worst first, bottom named
  apr penalty <agent> [points] <reason...>  DEMOTE: pay cut + company announcement
  apr reward  <agent> [points] <reason...>  PROMOTE: raise + company announcement
  apr brief [agent]                      standings + personal debt/title brief for a spawn prompt
  apr history                            promotion/demotion log, oldest first
  apr director <name>                    name the Director (above CEO; never promoted/demoted)
  apr ceo <name>                         name the CEO (main agent; demotable like everyone)
  apr install <tool>                     all | muse | claude-code | antigravity | gemini | cursor | generic | github
  apr demo                               print a full demo story (no files touched)
  apr pr-comment [--print]               post/update PR scorecard comment (CI; --print = body only)
  apr --help | --version

Examples:
  apr init --all my-project Research UI/UX Audit Coder CEO
  apr verdict impressed "Coder C" founder/review and services components impressed me
  apr verdict displeased "UI/UX,Research" approved average hero
  apr verdict impressed Research --dry-run found the component
  apr penalty "UI/UX" 2 approved average hero, not Apple-level feel
  apr reward Research found the component that impressed
  apr penalty CEO relayed average work as clean
  apr brief "UI/UX"

Rules: public standings worst-first, shame intentional but never demotivation
(every demotion carries a numbered comeback path; comeback work bottom first),
points are salary,
negative balance is debt, one reward cancels one penalty, rewards only when
the Director is impressed, fixing your own mistake pays nothing, CEO included.`;

const SNIPPET = `
## Agent penalty/reward — promotions, demotions, and salary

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
Include standings in every agent brief (\`npx agent-penalty-reward brief <agent>\`); every agent acknowledges title, balance, and debt in its log note/report.
Director only says impressed/displeased and what; CEO maintains points: \`npx agent-penalty-reward verdict impressed|displeased <agent[,agent]> <reason>\` (CEO auto-allocates; --dry-run suggests, --points N overrides). Relay the company announcement to all agents. Hooks auto-brief standings where installed; GitHub Action posts the PR scorecard comment.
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
function ensureHook(list, command) {
  if (!list.some(h => JSON.stringify(h).includes('agent-penalty-reward brief'))) list.push({ hooks: [{ type:'command', command }] });
}
function installClaudeHooks() {
  mergeJson(path.join(dir,'.claude','settings.json'), data => {
    data.hooks = data.hooks || {};
    data.hooks.SessionStart = data.hooks.SessionStart || [];
    if (!data.hooks.SessionStart.some(h=>JSON.stringify(h).includes('agent-penalty-reward brief')))
      data.hooks.SessionStart.push({ matcher:'startup|resume|clear|compact', hooks:[{type:'command',command:'npx --yes agent-penalty-reward brief 2>/dev/null || true'}]});
    data.hooks.UserPromptSubmit = data.hooks.UserPromptSubmit || [];
    ensureHook(data.hooks.UserPromptSubmit, 'npx --yes agent-penalty-reward brief 2>/dev/null || true');
  });
}
function installCursorHooks() {
  mergeJson(path.join(dir,'.cursor','hooks.json'), data => {
    data.version = data.version || 1; data.hooks = data.hooks || {};
    for (const ev of ['sessionStart','beforeSubmitPrompt']) {
      data.hooks[ev] = data.hooks[ev] || [];
      if (!data.hooks[ev].some(h=>JSON.stringify(h).includes('agent-penalty-reward brief')))
        data.hooks[ev].push({ command:'npx --yes agent-penalty-reward brief' });
    }
  });
}
function installGenericHooks() {
  const file = path.join(dir,'.agent-penalty-reward','brief.sh');
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,'#!/bin/sh\n# Auto-brief: wire into your tool session-start / pre-prompt hook.\nexec npx --yes agent-penalty-reward brief "$@"\n',{mode:0o755});
  console.log('wrote',path.relative(dir,file));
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
    const all = args.includes('--all');
    const clean = args.filter(a => a !== '--all');
    let card = lib.load(dir);
    if (card && !all) { console.error('Scorecard already exists here. Use apr init --all to add every tool/hooks/GitHub Action.'); process.exit(1); }
    if (!card) {
      const [project, ...agents] = clean;
      card = lib.emptyScorecard(project);
      (agents.length ? agents : DEFAULT_AGENTS).forEach(a => lib.ensureAgent(card, a));
      lib.save(dir, card);
    }
    if (all) INSTALLERS.all();
    console.log(lib.toMarkdown(card));
    if (all) console.log('One-command install complete: scorecard + Muse + Claude Code (+hooks) + Antigravity/Gemini + Cursor (+hooks) + AGENTS.md + GitHub Action PR scorecard.');
    break;
  }
  case 'verdict': {
    const dryRun = args.includes('--dry-run');
    let points; const clean=[];
    for (let i=0;i<args.length;i++) {
      if (args[i]==='--dry-run') continue;
      if (args[i]==='--points') { points = Number(args[++i]); continue; }
      clean.push(args[i]);
    }
    const [verdict, agent, ...reasonParts] = clean;
    if (!verdict || !agent || !reasonParts.length) { console.error('Usage: apr verdict impressed|displeased <agent[,agent...]> <what impressed/displeased the Director...> [--dry-run] [--points N]'); process.exit(1); }
    const card = needCard();
    const result = lib.applyVerdict(card, verdict, agent, reasonParts.join(' '), { dryRun, points });
    if (dryRun) {
      console.log('CEO SUGGESTED ALLOCATION (dry run, nothing recorded):');
      result.allocations.forEach(a=>console.log('- '+a.explanation));
    } else {
      lib.save(dir, card);
      console.log(result.announcements.join('\n\n'));
    }
    break;
  }
  case 'demo': {
    const card = lib.emptyScorecard('demo-company','Director');
    ['Research','UI/UX','Audit','Coder C','CEO'].forEach(a=>lib.ensureAgent(card,a));
    console.log('DEMO STORY — no files touched. Director only says impressed/displeased; CEO maintains points.\n');
    console.log(lib.applyVerdict(card,'displeased','UI/UX,Research','approved average hero, reused settled patterns').announcements.join('\n\n'));
    console.log('\n'+lib.applyVerdict(card,'impressed','Coder C','founder/review and services components impressed me').announcements.join('\n\n'));
    console.log('\n'+lib.applyVerdict(card,'displeased','CEO','relayed average work as clean').announcements.join('\n\n'));
    console.log('\n'+lib.brief(card,'UI/UX'));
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
    const { agent, points, reason } = parseEntry(args);
    if (!agent || !reason) { console.error(`Usage: apr ${cmd} <agent> [points] <reason...>`); process.exit(1); }
    const card = needCard();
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
    console.log(`CEO named: ${args.join(' ')}. The CEO is on the table and demotable like everyone else.`);
    console.log(lib.brief(card, args.join(' ')));
    break;
  }
  case 'install': {
    const tool = (args[0] || 'generic').toLowerCase();
    if (!INSTALLERS[tool]) { console.error('Tools: all, muse, claude-code, antigravity, gemini, cursor, generic, github'); process.exit(1); }
    INSTALLERS[tool]();
    if (!lib.load(dir)) {
      const card = lib.emptyScorecard(path.basename(dir));
      DEFAULT_AGENTS.forEach(a => lib.ensureAgent(card, a));
      lib.save(dir, card);
      console.log('initialised scorecard');
    }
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

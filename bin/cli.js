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
  apr init [project] [agent...]          create .agent-scorecard.json + AGENT-SCORECARD.md
  apr standings                          public scorecard, worst first, bottom named
  apr penalty <agent> [points] <reason...>  DEMOTE: pay cut + company announcement
  apr reward  <agent> [points] <reason...>  PROMOTE: raise + company announcement
  apr brief [agent]                      standings + personal debt/title brief for a spawn prompt
  apr history                            promotion/demotion log, oldest first
  apr director <name>                    name the Director (above CEO; never promoted/demoted)
  apr ceo <name>                         name the CEO (main agent; demotable like everyone)
  apr install <tool>                     muse | claude-code | antigravity | gemini | cursor | generic
  apr --help | --version

Examples:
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
Update after each verdict: \`npx agent-penalty-reward penalty|reward <agent> [points] <reason>\` and relay the company announcement to all agents.
`;

const INSTALLERS = {
  muse: () => writeFile(path.join(dir, 'agent-penalty-reward-SKILL.md'),
    fs.readFileSync(path.join(__dirname, '..', 'templates', 'muse-skill.md'), 'utf8')),
  'claude-code': () => appendFile(path.join(dir, 'CLAUDE.md'), SNIPPET),
  antigravity: () => { appendFile(path.join(dir, 'GEMINI.md'), SNIPPET); appendFile(path.join(dir, 'AGENTS.md'), SNIPPET); },
  gemini: () => INSTALLERS.antigravity(),
  cursor: () => {
    fs.mkdirSync(path.join(dir, '.cursor', 'rules'), { recursive: true });
    writeFile(path.join(dir, '.cursor', 'rules', 'agent-penalty-reward.mdc'),
      fs.readFileSync(path.join(__dirname, '..', 'templates', 'cursor.mdc'), 'utf8'));
  },
  generic: () => appendFile(path.join(dir, 'AGENTS.md'), SNIPPET),
};
INSTALLERS.agents = INSTALLERS.generic;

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
    if (lib.load(dir)) { console.error('Scorecard already exists here.'); process.exit(1); }
    const [project, ...agents] = args;
    const card = lib.emptyScorecard(project);
    (agents.length ? agents : DEFAULT_AGENTS).forEach(a => lib.ensureAgent(card, a));
    lib.save(dir, card);
    console.log(lib.toMarkdown(card));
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
    if (!INSTALLERS[tool]) { console.error('Tools: muse, claude-code, antigravity, gemini, cursor, generic'); process.exit(1); }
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

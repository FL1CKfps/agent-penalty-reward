#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const lib = require('../src/index.js');
const pkg = require('../package.json');

const [, , cmd, ...args] = process.argv;
const dir = process.cwd();

function needCard() {
  const card = lib.load(dir);
  if (!card) { console.error('No scorecard here. Run: apr init [project] [agent...]'); process.exit(1); }
  return card;
}


const HELP = `agent-penalty-reward (apr) v${pkg.version}
Penalty/reward social system for multi-agent AI work.

Usage:
  apr init [project] [agent...]     create .agent-scorecard.json + AGENT-SCORECARD.md
  apr standings                     print public scorecard
  apr penalty <agent> <reason...>   record penalty (attribution: proposed/approved/built/relayed)
  apr reward <agent> <reason...>    record reward (only when the human is impressed)
  apr brief [agent]                 standings text to paste into an agent brief
  apr history                       penalty/reward log, oldest first
  apr install <tool>                muse | claude-code | antigravity | gemini | cursor | generic
  apr --help | --version

Rules: public standings, shame intentional, one reward cancels one penalty,
rewards only when the human is impressed, conductor included.`;

const SNIPPET = `\n## Agent penalty/reward scorecard\nRead AGENT-SCORECARD.md before starting. Public standings, shame intentional, one reward cancels one penalty, rewards only when the human is impressed, conductor included. Acknowledge your standing in your log note. Attribution by actual responsibility: proposed / approved / built / relayed. Update with: npx agent-penalty-reward penalty|reward <agent> <reason>\n`;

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
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes('Agent penalty/reward scorecard')) {
    console.log('already installed in', path.relative(dir, file)); return;
  }
  fs.appendFileSync(file, content); console.log('updated', path.relative(dir, file));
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
    console.log(lines.length ? lines.join('\n') : 'No penalties or rewards yet. Everyone is clean, nobody is impressive.');
    break;
  }
  case 'init': {
    if (lib.load(dir)) { console.error('Scorecard already exists here.'); process.exit(1); }
    const [project, ...agents] = args;
    const card = lib.emptyScorecard(project);
    (agents.length ? agents : ['Research', 'UI/UX', 'Audit', 'Coder', 'Conductor'])
      .forEach(a => lib.ensureAgent(card, a));
    lib.save(dir, card);
    console.log(lib.toMarkdown(card));
    break;
  }
  case 'standings': console.log(lib.toMarkdown(needCard())); break;
  case 'penalty':
  case 'reward': {
    const [agent, ...reason] = args;
    if (!agent || !reason.length) { console.error(`Usage: apr ${cmd} <agent> <reason...>`); process.exit(1); }
    const card = needCard();
    (cmd === 'penalty' ? lib.addPenalty : lib.addReward)(card, agent, reason.join(' '));
    lib.save(dir, card);
    console.log(lib.brief(card, agent));
    break;
  }
  case 'brief': console.log(lib.brief(needCard(), args[0])); break;
  case 'install': {
    const tool = (args[0] || 'generic').toLowerCase();
    if (!INSTALLERS[tool]) { console.error('Tools: muse, claude-code, antigravity, gemini, cursor, generic'); process.exit(1); }
    INSTALLERS[tool]();
    if (!lib.load(dir)) { const card = lib.emptyScorecard(path.basename(dir)); ['Research', 'UI/UX', 'Audit', 'Coder', 'Conductor'].forEach(a => lib.ensureAgent(card, a)); lib.save(dir, card); console.log('initialised scorecard'); }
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

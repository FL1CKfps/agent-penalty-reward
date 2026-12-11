'use strict';
const test = require('node:test');
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const lib = require('../src/index.js');

test('penalty, reward cancels, standings sorted worst first', () => {
  const card = lib.emptyScorecard('demo');
  ['Research', 'UI/UX', 'Coder'].forEach(a => lib.ensureAgent(card, a));
  lib.addPenalty(card, 'Research', 'average pattern');
  lib.addPenalty(card, 'Research', 'no new components');
  lib.addPenalty(card, 'UI/UX', 'approved average');
  lib.addReward(card, 'Research', 'impressed the human');
  const s = lib.standings(card);
  assert.strictEqual(s[0].net, -1);
  assert.strictEqual(card.agents.Research.penalties.length, 2);
  assert.strictEqual(lib.net(card.agents.Research), -1);
  assert.match(lib.toMarkdown(card), /\| Research \| 2 \(/);
  assert.match(lib.brief(card, 'UI/UX'), /penalised/);
});

test('save/load roundtrip writes json + markdown', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  const card = lib.emptyScorecard('demo');
  lib.addPenalty(card, 'Conductor', 'relayed average as clean');
  lib.save(dir, card);
  assert.strictEqual(lib.load(dir).agents.Conductor.penalties.length, 1);
  assert.match(fs.readFileSync(path.join(dir, 'AGENT-SCORECARD.md'), 'utf8'), /Conductor/);
});

const { execFileSync } = require('child_process');
const CLI = path.join(__dirname, '..', 'bin', 'cli.js');
function runCli(args, cwd) {
  return execFileSync(process.execPath, [CLI, ...args], { cwd, encoding: 'utf8' });
}

test('validation: empty agent or reason throws', () => {
  const card = lib.emptyScorecard('demo');
  assert.throws(() => lib.addPenalty(card, '', 'reason'), /Agent name/);
  assert.throws(() => lib.addPenalty(card, 'Coder', '  '), /reason is required/);
  assert.throws(() => lib.addReward(card, 'Coder'), /reason is required/);
});

test('markdown escaping: pipes in reasons do not break the table', () => {
  const card = lib.emptyScorecard('demo');
  lib.addPenalty(card, 'Coder', 'broke a|b layout');
  assert.match(lib.toMarkdown(card), /a\\\|b/);
});

test('history logs penalties and rewards in order', () => {
  const card = lib.emptyScorecard('demo');
  lib.addPenalty(card, 'Research', 'average', '2026-12-11');
  lib.addReward(card, 'Research', 'impressed', '2026-12-12');
  const h = lib.history(card);
  assert.strictEqual(h.length, 2);
  assert.match(h[0], /PENALTY\s+Research: average/);
  assert.match(h[1], /REWARD\s+Research: impressed/);
});

test('corrupt scorecard gives a clear error', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  fs.writeFileSync(path.join(dir, '.agent-scorecard.json'), '{nope');
  assert.throws(() => lib.load(dir), /Corrupt scorecard/);
});

test('cli: --version, --help, unknown command exits 1', () => {
  assert.match(runCli(['--version'], os.tmpdir()), /^\d+\.\d+\.\d+/);
  assert.match(runCli(['--help'], os.tmpdir()), /apr penalty/);
  assert.throws(() => runCli(['bogus'], os.tmpdir()));
});

test('cli: init, penalty, reward, history, install idempotent', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  runCli(['init', 'demo', 'Research', 'Coder'], dir);
  runCli(['penalty', 'Research', 'approved', 'average'], dir);
  runCli(['reward', 'Research', 'impressed', 'the', 'human'], dir);
  assert.match(runCli(['standings'], dir), /\| Research \| 1 .*\| 1 .*\| 0 \|/);
  assert.match(runCli(['history'], dir), /PENALTY/);
  runCli(['install', 'claude-code'], dir);
  const once = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
  runCli(['install', 'claude-code'], dir);
  assert.strictEqual(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), once);
});

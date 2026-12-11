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
  assert.match(lib.toMarkdown(card), /\| Research \| Probation \| -1 \| 2 \(/);
  assert.match(lib.brief(card, 'UI/UX'), /DEBT/);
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
  assert.match(h[0], /DEMOTION\s+Research: average/);
  assert.match(h[1], /PROMOTION\s+Research: impressed/);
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
  assert.match(runCli(['standings'], dir), /\| Research \| Associate \| \+0 \| 1 .*\| 1 /);
  assert.match(runCli(['history'], dir), /DEMOTION/);
  runCli(['install', 'claude-code'], dir);
  const once = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
  runCli(['install', 'claude-code'], dir);
  assert.strictEqual(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8'), once);
});


test('harsh: ranks, debt, bottom shame, announcement', () => {
  const card = lib.emptyScorecard('demo');
  ['Research', 'UI/UX', 'Audit', 'Coder', 'CEO'].forEach(a => lib.ensureAgent(card, a));
  lib.addPenalty(card, 'UI/UX', 'approved average hero', undefined, 2);
  lib.addPenalty(card, 'UI/UX', 'not Apple-level feel', undefined, 2);
  lib.addPenalty(card, 'CEO', 'relayed average as clean');
  const s = lib.standings(card);
  assert.strictEqual(s[0].name, 'UI/UX');
  assert.strictEqual(s[0].title, 'Performance Improvement Plan');
  assert.strictEqual(s[0].debt, 4);
  assert.match(card.lastAnnouncement, /COMPANY ANNOUNCEMENT/);
  assert.match(lib.bottomLine(card), /BOTTOM OF THE COMPANY: UI\/UX/);
  assert.match(lib.brief(card, 'UI/UX'), /DEBT of 4/);
  assert.strictEqual(lib.rankFor(-1, 'ceo').title, 'CEO on Probation');
  assert.strictEqual(lib.rankFor(-5, 'agent').title, 'Termination Review');
  assert.strictEqual(lib.rankFor(5, 'agent').title, 'Partner');
});

test('harsh: CEO demotion announced, promotion cancels debt', () => {
  const card = lib.emptyScorecard('demo');
  lib.setCeo(card, 'Eight');
  lib.addPenalty(card, 'Eight', 'relayed average as clean');
  assert.match(card.lastAnnouncement, /Eight, the CEO has been DEMOTED/);
  assert.match(card.lastAnnouncement, /CEO on Probation/);
  lib.addReward(card, 'Eight', 'caught the defect before the human did');
  assert.match(card.lastAnnouncement, /PROMOTION AND RAISE/);
  assert.strictEqual(lib.net(card.agents.Eight), 0);
});

test('cli: multi-point demotion announcement and ceo command', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  runCli(['init', 'demo', 'Research', 'UI/UX', 'CEO'], dir);
  const out = runCli(['penalty', 'UI/UX', '2', 'approved', 'average', 'hero'], dir);
  assert.match(out, /DEMOTION AND PAY CUT/);
  assert.match(out, /Salary docked: 2 credits/);
  assert.match(out, /BOTTOM OF THE COMPANY: UI\/UX/);
  assert.match(runCli(['brief', 'UI/UX'], dir), /DEBT of 2/);
  assert.match(runCli(['ceo', 'Eight'], dir), /CEO named: Eight/);
  assert.match(runCli(['standings'], dir), /Eight \(CEO\)/);
});

test('validation: fractional points rejected', () => {
  const card = lib.emptyScorecard('demo');
  assert.throws(() => lib.addPenalty(card, 'Coder', 'bad', undefined, 0), /positive whole number/);
  assert.throws(() => lib.addReward(card, 'Coder', 'good', undefined, 1.5), /positive whole number/);
});

test('comeback: exact promotions to zero/top, next earnable, bottom first', () => {
  const card = lib.emptyScorecard('demo');
  ['UI/UX', 'Audit', 'Coder'].forEach(a => lib.ensureAgent(card, a));
  lib.addReward(card, 'Coder', 'impressed');
  lib.addPenalty(card, 'UI/UX', 'average hero', undefined, 4);
  const c = lib.comeback(card, 'UI/UX');
  assert.strictEqual(c.promotionsToZero, 4);
  assert.strictEqual(c.promotionsToTopBalance, 5);
  assert.strictEqual(c.promotionsToTakeTop, 6);
  assert.strictEqual(c.isBottom, true);
  assert.deepStrictEqual(c.nextPromotion, { points: 1, balanceAfter: -3, titleAfter: 'Final Warning' });
  assert.strictEqual(c.nextTitle.title, 'Final Warning');
  assert.match(card.lastAnnouncement, /COMEBACK PATH for UI\/UX: 4 promotions to zero, 5 promotions to reach the top balance \+1 held by Coder, 6 promotions to take the top outright/);
  assert.match(card.lastAnnouncement, /Next earnable promotion: 1 promotion moves -4/);
  assert.match(card.lastAnnouncement, /Comeback work is assigned bottom first/);
  assert.match(lib.brief(card, 'UI/UX'), /Shame is fuel, not demotivation/);
  assert.match(lib.toMarkdown(card), /## Comeback paths, worst first/);
  const top = lib.comeback(card, 'Coder');
  assert.strictEqual(top.isTop, true);
  assert.strictEqual(top.promotionsToTakeTop, 0);
});

test('comeback: no hopeless language in announcements, briefs, markdown', () => {
  const card = lib.emptyScorecard('demo');
  ['UI/UX', 'Audit'].forEach(a => lib.ensureAgent(card, a));
  lib.addPenalty(card, 'UI/UX', 'average', undefined, 6);
  const text = [card.lastAnnouncement, lib.brief(card, 'UI/UX'), lib.toMarkdown(card), lib.RULES].join('\n');
  assert.doesNotMatch(text, /last chance|earn or sink|be replaced|zero is not impressive|nobody remembers/i);
  assert.match(text, /never demotivation/i);
});

test('director: above CEO, never promoted/demoted/ranked, sole goal impress Director', () => {
  const card = lib.emptyScorecard('demo', 'Akshat');
  lib.setCeo(card, 'Eight');
  lib.ensureAgent(card, 'Research');
  assert.strictEqual(lib.directorName(card), 'Akshat');
  assert.throws(() => lib.addReward(card, 'Akshat', 'great'), /Director and cannot be promoted/);
  assert.throws(() => lib.addPenalty(card, 'Director', 'bad'), /Director and cannot be demoted/);
  assert.throws(() => lib.ensureAgent(card, 'Akshat'), /never promoted, demoted, ranked/);
  assert.throws(() => lib.setCeo(card, 'Akshat'), /Director/);
  assert.ok(!lib.standings(card).some(s => s.name === 'Akshat'));
  lib.addReward(card, 'Research', 'founder/review component impressed', undefined, 2);
  assert.match(card.lastAnnouncement, /Director: Akshat — above the CEO, never promoted or demoted/);
  assert.match(card.lastAnnouncement, /Director's verdict: impressed\. CEO allocated 2 points by actual responsibility/);
  assert.match(lib.brief(card, 'Research'), /sole goal is to impress the Director/);
  assert.match(lib.toMarkdown(card), /Director: Akshat/);
  assert.match(lib.RULES, /THE DIRECTOR IS ABOVE THE CEO/);
  assert.match(lib.RULES, /allocates points by actual responsibility/);
});

test('director: cli command, migration default, save/load', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  runCli(['init', 'demo', 'Research', 'CEO'], dir);
  assert.match(runCli(['director', 'Akshat'], dir), /Director named: Akshat\. Above the CEO/);
  assert.strictEqual(lib.load(dir).director.name, 'Akshat');
  assert.throws(() => runCli(['penalty', 'Akshat', 'bad'], dir));
  assert.match(runCli(['brief', 'Research'], dir), /DIRECTOR: Akshat/);
  const old = lib.emptyScorecard('old'); delete old.director;
  const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  fs.writeFileSync(path.join(dir2, '.agent-scorecard.json'), JSON.stringify(old));
  assert.strictEqual(lib.directorName(lib.load(dir2)), 'Director');
});

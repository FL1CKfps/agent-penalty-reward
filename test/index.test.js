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

test('verdict: Director impressed/displeased, CEO auto-allocates', () => {
  const card = lib.emptyScorecard('demo','Akshat');
  ['UI/UX','Research','Coder C','CEO'].forEach(a=>lib.ensureAgent(card,a));
  let r = lib.applyVerdict(card,'displeased','UI/UX,Research','approved average hero');
  assert.deepStrictEqual(r.allocations.map(a=>a.points),[1,1]);
  r = lib.applyVerdict(card,'impressed','Coder C','founder/review and services components impressed me');
  assert.strictEqual(r.allocations[0].points,2);
  assert.match(r.announcements[0],/CEO allocation: 2 credits/);
  assert.strictEqual(lib.net(card.agents['Coder C']),2);
  assert.strictEqual(lib.suggestAllocation(card,'impressed','Research','amazing component').points,2);
  assert.strictEqual(lib.suggestAllocation(card,'impressed','Research','fixed your own mistake').points,0);
  const dry = lib.applyVerdict(card,'impressed','Research','great find',{dryRun:true});
  assert.strictEqual(dry.dryRun,true); assert.strictEqual(lib.net(card.agents.Research),-1);
  lib.applyVerdict(card,'displeased','CEO','relayed average as clean',{points:2});
  assert.strictEqual(lib.net(card.agents.CEO),-2);
  assert.throws(()=>lib.applyVerdict(card,'meh','Research','x'),/impressed or displeased/);
  assert.match(lib.prCommentBody(card),/agent-penalty-reward:scorecard/);
});

test('cli: init --all one command, verdict, demo, pr-comment print, idempotent hooks', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  fs.mkdirSync(path.join(dir,'.claude'),{recursive:true});
  fs.writeFileSync(path.join(dir,'.claude','settings.json'),JSON.stringify({hooks:{Stop:[{hooks:[{type:'command',command:'echo keep'}]}]}}));
  const out = runCli(['init','--all','demo','Research','UI/UX','Coder C','CEO'],dir);
  assert.match(out,/One-command install complete/);
  for (const f of ['.agent-scorecard.json','AGENT-SCORECARD.md','CLAUDE.md','GEMINI.md','AGENTS.md','agent-penalty-reward-SKILL.md',
    '.claude/settings.json','.cursor/rules/agent-penalty-reward.mdc','.cursor/hooks.json','.agent-penalty-reward/brief.sh','.github/workflows/agent-scorecard.yml'])
    assert.ok(fs.existsSync(path.join(dir,f)),f);
  const settings=JSON.parse(fs.readFileSync(path.join(dir,'.claude','settings.json'),'utf8'));
  assert.match(JSON.stringify(settings),/echo keep/); assert.match(JSON.stringify(settings),/SessionStart/);
  assert.match(fs.readFileSync(path.join(dir,'.github/workflows/agent-scorecard.yml'),'utf8'),/pr-comment/);
  runCli(['install','all'],dir);
  const settings2=JSON.parse(fs.readFileSync(path.join(dir,'.claude','settings.json'),'utf8'));
  assert.strictEqual(settings2.hooks.SessionStart.length,1);
  assert.match(runCli(['verdict','impressed','Coder C','two components impressed me'],dir),/CEO allocation: 2 credits/);
  assert.match(runCli(['verdict','displeased','UI/UX,Research','approved average hero'],dir),/DEMOTION/);
  assert.match(runCli(['verdict','impressed','Research','--dry-run','great find'],dir),/SUGGESTED ALLOCATION/);
  assert.match(runCli(['demo'],dir),/DEMO STORY/);
  assert.match(runCli(['pr-comment','--print'],dir),/Agent scorecard/);
  assert.strictEqual(lib.load(dir).agents['Coder C'].rewards[0].points,2);
});

test('solo: point card, social standing, verdict without agent, brief/markdown', () => {
  const card = lib.emptyScorecard('demo','Akshat',{mode:'solo',agent:'Eight'});
  assert.strictEqual(lib.modeOf(card),'solo');
  assert.strictEqual(lib.mainAgentName(card),'Eight');
  assert.strictEqual(lib.standings(card)[0].title,'Main Agent');
  let r = lib.applyVerdict(card,'displeased',null,'average work, relayed as clean');
  assert.strictEqual(r.allocations[0].agent,'Eight');
  assert.match(r.announcements[0],/SOLO DEMOTION/);
  assert.match(r.announcements[0],/Social standing: Main Agent → Main Agent on Probation/);
  assert.match(r.announcements[0],/No company table to hide in/);
  assert.match(lib.brief(card),/SOLO POINT CARD/);
  assert.match(lib.brief(card),/DEBT of 1/);
  assert.match(lib.brief(card),/COMEBACK PATH for Eight: 1 promotion to zero/);
  assert.match(lib.toMarkdown(card),/Mode: solo/);
  assert.match(lib.toMarkdown(card),/Trusted Right Hand/);
  assert.match(lib.bottomLine(card),/SOCIAL STANDING: Eight \(Main Agent on Probation\)/);
  assert.strictEqual(lib.comeback(card,'Eight').promotionsToZero,1);
  assert.strictEqual(lib.rankFor(3,'solo').title,'Trusted Right Hand');
  assert.strictEqual(lib.rankFor(-4,'solo').title,'Main Agent, Termination Review');
  r = lib.applyVerdict(card,'impressed',null,'amazing recovery, components impressed me');
  assert.strictEqual(lib.net(card.agents.Eight),1);
  assert.match(r.announcements[0],/SOLO PROMOTION/);
  assert.match(lib.prCommentBody(card),/Mode: \*\*solo\*\*/);
  assert.match(lib.history(card)[0],/\[solo; balance -1, Main Agent on Probation\]/);
  assert.throws(()=>lib.addReward(card,'Akshat','great'),/Director/);
});

test('modes: auto detect, switching preserves, second agent auto-switches solo to multi', () => {
  assert.strictEqual(lib.detectMode([]),'solo');
  assert.strictEqual(lib.detectMode(['Eight']),'solo');
  assert.strictEqual(lib.detectMode(['Eight','Research']),'multi');
  assert.strictEqual(lib.modeOf(lib.emptyScorecard('x','D',{mode:'auto'})),'solo');
  assert.strictEqual(lib.modeOf(lib.emptyScorecard('x','D',{mode:'auto',agents:['A','B']})),'multi');
  const card = lib.emptyScorecard('demo','Akshat',{mode:'solo',agent:'Eight'});
  lib.applyVerdict(card,'displeased',null,'average work');
  lib.ensureAgent(card,'Research');
  assert.strictEqual(lib.modeOf(card),'multi');
  assert.strictEqual(card.agents.Eight.role,'ceo');
  assert.strictEqual(lib.net(card.agents.Eight),-1);
  assert.strictEqual(lib.standings(card).length,2);
  lib.addReward(card,'Research','found it',undefined,2);
  lib.setMode(card,'solo','Eight');
  assert.strictEqual(lib.standings(card).length,1);
  assert.strictEqual(lib.net(card.agents.Research),2); // dormant preserved
  lib.setMode(card,'multi');
  assert.strictEqual(lib.standings(card).length,2);
  assert.strictEqual(lib.standings(card).at(-1).name,'Research');
  lib.setMode(card,'auto');
  assert.strictEqual(lib.modeOf(card),'multi');
  assert.throws(()=>lib.setMode(card,'bogus'),/solo, multi, or auto/);
});

test('modes: migration existing defaults multi, solo save/load', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  const old = lib.emptyScorecard('old'); delete old.mode; delete old.mainAgent;
  lib.ensureAgent(old,'Research');
  fs.writeFileSync(path.join(dir,'.agent-scorecard.json'),JSON.stringify(old));
  const migrated = lib.load(dir);
  assert.strictEqual(lib.modeOf(migrated),'multi');
  const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  const solo = lib.emptyScorecard('solo','Akshat',{mode:'solo',agent:'Eight'});
  lib.applyVerdict(solo,'displeased',null,'average work');
  lib.save(dir2,solo);
  const loaded = lib.load(dir2);
  assert.strictEqual(lib.modeOf(loaded),'solo');
  assert.strictEqual(loaded.agents.Eight.role,'solo');
  assert.match(fs.readFileSync(path.join(dir2,'AGENT-SCORECARD.md'),'utf8'),/Solo agent point card/);
  assert.strictEqual(JSON.parse(fs.readFileSync(path.join(dir2,'.agent-scorecard.json'),'utf8')).lastVerdict,undefined);
});

test('cli: solo init/verdict/brief/mode switch, auto, demo modes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  assert.match(runCli(['init','--mode','solo','--all','demo','Eight'],dir),/Mode: solo/);
  assert.match(runCli(['verdict','displeased','average','work'],dir),/SOLO DEMOTION/);
  assert.match(runCli(['brief'],dir),/Main Agent on Probation/);
  assert.match(runCli(['penalty','2','very','bad','answer'],dir),/Demoted Main Agent|Final Warning/);
  assert.match(runCli(['mode'],dir),/Mode: solo/);
  assert.match(runCli(['verdict','displeased','--agent','Research','average','pattern'],dir),/DEMOTION/);
  assert.strictEqual(lib.modeOf(lib.load(dir)),'multi'); // second agent auto-switch
  assert.match(runCli(['mode','solo','Eight'],dir),/Mode switched: solo/);
  assert.match(runCli(['standings'],dir),/Solo agent point card/);
  assert.match(runCli(['demo','--mode','solo'],dir),/DEMO STORY — SOLO/);
  assert.match(runCli(['demo','--mode','auto'],dir),/SOLO MODE[\s\S]*MULTI MODE/);
  const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  assert.match(runCli(['init','--mode','auto','demo','Eight'],dir2),/Mode: solo/);
  const dir3 = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  assert.match(runCli(['init','--mode=auto','demo','Research','Coder'],dir3),/Mode: multi/);
  const dir4 = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  runCli(['install','generic'],dir4);
  assert.strictEqual(lib.modeOf(lib.load(dir4)),'solo');
});

test('v0.5 templates: 20 unique, apply sets roster/season/mode', () => {
  assert.strictEqual(lib.TEMPLATES.length, 20);
  assert.strictEqual(new Set(lib.TEMPLATES.map(t => t.id)).size, 20);
  for (const t of lib.TEMPLATES) {
    assert.ok(t.name && t.tagline && t.agents.length && t.houseRules.length >= 3, t.id);
  }
  const card = lib.emptyScorecard('hack', null, { template: 'hackathon-team' });
  assert.strictEqual(card.template.id, 'hackathon-team');
  assert.ok(Object.keys(card.agents).length >= 3);
  assert.ok(card.season && card.season.lengthDays > 0);
  const solo = lib.emptyScorecard('me', null, { template: 'solo-founder' });
  assert.strictEqual(lib.modeOf(solo), 'solo');
  assert.throws(() => lib.getTemplate('nope'), /Unknown template/);
  assert.ok(lib.listTemplates().length === 20);
});

test('v0.5 auto-verdict signals, cancel, dry-run', () => {
  const card = lib.emptyScorecard('x'); lib.ensureAgent(card, 'Coder');
  const dry = lib.autoVerdict(card, { agent: 'Coder', tests: 'pass', review: 'approved', pr: 'merged' }, { dryRun: true });
  assert.strictEqual(dry.points, 3); assert.strictEqual(lib.net(card.agents.Coder), 0);
  const r = lib.autoVerdict(card, { agent: 'Coder', tests: 'fail', review: 'changes' });
  assert.strictEqual(r.type, 'penalty'); assert.strictEqual(lib.net(card.agents.Coder), -2);
  const none = lib.autoVerdict(card, { agent: 'Coder', tests: 'pass', review: 'changes' });
  assert.strictEqual(none.type, 'none'); assert.strictEqual(lib.net(card.agents.Coder), -2);
});

test('v0.5 streaks, badges, season champion + reset', () => {
  const card = lib.emptyScorecard('x'); ['A','B'].forEach(a=>lib.ensureAgent(card,a));
  lib.startSeason(card, { name: 'S1', lengthDays: 7 });
  assert.match(lib.seasonStatus(card).message, /S1/);
  for (let i=0;i<3;i++) lib.addReward(card, 'A', 'impressed '+i);
  lib.addPenalty(card, 'B', 'average');
  assert.strictEqual(lib.streaks(card).A.bestRewardStreak, 3);
  assert.ok(lib.badgesFor(card, 'A').some(b => b.id === 'hat-trick'));
  assert.ok(lib.badgesFor(card, 'B').some(b => b.id === 'in-debt'));
  const arch = lib.endSeason(card);
  assert.strictEqual(arch.champion, 'A');
  assert.strictEqual(lib.net(card.agents.A), 0);
  assert.ok(card.history.length >= 4);
  assert.ok(lib.badgesFor(card, 'A').some(b => b.id === 'season-champion'));
});

test('v0.5 leaderboard/dashboard html + charts', () => {
  const card = lib.emptyScorecard('demo<x>'); lib.ensureAgent(card, 'Coder');
  lib.addReward(card, 'Coder', 'great');
  const html = lib.leaderboardHtml(card);
  assert.match(html, /Agent Leaderboard/); assert.match(html, /Coder/);
  assert.doesNotMatch(html, /demo<x>/);
  assert.match(lib.dashboardHtml(card), /Balance chart/);
  assert.strictEqual(lib.chartsData(card).series.Coder.at(-1).balance, 1);
});

test('v0.5 notify payloads + send with mock fetch', async () => {
  const card = lib.emptyScorecard('x'); lib.ensureAgent(card, 'Coder');
  lib.addReward(card, 'Coder', 'great');
  assert.ok(lib.announcementPayload(card, 'slack').text.includes('PROMOTION'));
  assert.ok(lib.announcementPayload(card, 'discord').content.length <= 2000);
  assert.strictEqual(lib.announcementPayload(card, 'telegram').parse_mode, 'HTML');
  let sent = null;
  const r = await lib.sendAnnouncement(card, 'slack', 'https://example.invalid/hook', async (url, opts) => { sent = { url, opts }; return { ok: true }; });
  assert.strictEqual(r.sent, true); assert.ok(sent.opts.body.includes('PROMOTION'));
  await assert.rejects(() => lib.sendAnnouncement(card, 'slack', null), /No webhook/);
});

test('v0.5 anti-gaming: no self-reward, evidence, appeal overturn', () => {
  const card = lib.emptyScorecard('x'); lib.ensureAgent(card, 'Coder');
  assert.throws(() => lib.addReward(card, 'Coder', 'I am great', null, 1, { actor: 'Coder' }), /no self-reward/);
  card.settings.requireEvidence = true;
  assert.throws(() => lib.addPenalty(card, 'Coder', 'bad'), /evidence is required/);
  lib.addPenalty(card, 'Coder', 'bad', null, 1, { evidence: 'CI log' });
  assert.strictEqual(lib.net(card.agents.Coder), -1);
  const a = lib.appeal(card, 0, 'Coder', 'flaky test, evidence attached');
  const resolved = lib.resolveAppeal(card, a.id, 'overturned');
  assert.strictEqual(resolved.status, 'overturned');
  assert.strictEqual(lib.net(card.agents.Coder), 0);
});

test('v0.6 automatic: subagent pending, Director impressed chat auto-allocates', () => {
  const card = lib.emptyScorecard('x'); ['Research','Coder','CEO'].forEach(a=>lib.ensureAgent(card,a));
  const ev = lib.recordSubagentEvent(card, { id:'e1', agent:'Coder', status:'completed', summary:'built templates' });
  assert.strictEqual(ev.duplicate, false);
  assert.strictEqual(lib.net(card.agents.Coder), 0); // no points before Director verdict
  assert.strictEqual(lib.pendingWork(card).length, 1);
  assert.strictEqual(lib.recordSubagentEvent(card, { id:'e1', agent:'Coder' }).duplicate, true);
  const r = lib.processDirectorInput(card, 'amazing work, I am impressed');
  assert.strictEqual(r.matched, true); assert.deepStrictEqual(r.agents, ['Coder']);
  assert.ok(lib.net(card.agents.Coder) >= 2); // strong signal, allocated automatically
  assert.strictEqual(lib.pendingWork(card).length, 0); // settled
  assert.strictEqual(card.history.at(-1).source, 'automatic-watch');
  // neutral chat moves nothing; questions are not verdicts
  assert.strictEqual(lib.processDirectorInput(card, 'please continue with the next task').matched, false);
  assert.strictEqual(lib.parseDirectorInput(card, 'are you impressed?'), null);
  // displeased + mentioned agent
  lib.recordSubagentEvent(card, { id:'e2', agent:'Research', summary:'average hero' });
  const bad = lib.processDirectorInput(card, 'Research, that was average, not impressed');
  assert.strictEqual(bad.verdict, 'displeased'); assert.ok(lib.net(card.agents.Research) < 0);
});

test('v0.6 automatic: watch events, dedupe, solo director input', () => {
  const card = lib.emptyScorecard('x'); lib.ensureAgent(card,'Coder');
  lib.processWatchEvent(card, { type:'subagent-completed', id:'w1', agent:'Coder', summary:'shipped' });
  const r = lib.processWatchEvent(card, { type:'director-input', id:'w2', text:'excellent, impressed' });
  assert.strictEqual(r.matched, true); assert.ok(lib.net(card.agents.Coder) > 0);
  const dup = lib.processWatchEvent(card, { type:'director-input', id:'w2', text:'excellent, impressed' });
  assert.strictEqual(dup.duplicate, true);
  const solo = lib.emptyScorecard('me','Akshat',{mode:'solo',agent:'Eight'});
  const sr = lib.processDirectorInput(solo, 'well done, impressed');
  assert.deepStrictEqual(sr.agents, ['Eight']); assert.ok(lib.net(solo.agents.Eight) > 0);
});

test('v0.6 cli: watch --once, hooks, pending, director-input', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apr-'));
  runCli(['init','--all','demo','Research','Coder','CEO'],dir);
  const settings = JSON.parse(fs.readFileSync(path.join(dir,'.claude','settings.json'),'utf8'));
  assert.ok(JSON.stringify(settings).includes('hook user-prompt'));
  assert.ok(JSON.stringify(settings).includes('hook subagent-stop'));
  fs.mkdirSync(path.join(dir,'.agent-penalty-reward'),{recursive:true});
  fs.writeFileSync(path.join(dir,'.agent-penalty-reward','events.jsonl'),
    JSON.stringify({type:'subagent-completed',id:'c1',agent:'Coder',summary:'built it'})+'\n'+
    JSON.stringify({type:'director-input',id:'c2',text:'amazing, impressed'})+'\n');
  const out = runCli(['watch','--once'],dir);
  assert.match(out,/AUTOMATIC/);
  assert.ok(lib.net(lib.load(dir).agents.Coder) > 0);
  assert.match(runCli(['pending'],dir),/Watcher idle/);
  // hook stdin: subagent stop then director prompt
  const { execFileSync } = require('child_process');
  const hook = (args,input)=>execFileSync(process.execPath,[path.join(__dirname,'..','bin','cli.js'),...args],{cwd:dir,input,encoding:'utf8'});
  assert.match(hook(['hook','subagent-stop'],JSON.stringify({agent_type:'Research',last_assistant_message:'found it'})),/WATCHING/);
  assert.match(hook(['hook','user-prompt'],JSON.stringify({prompt:'brilliant, impressed'})),/AUTOMATIC/);
  assert.ok(lib.net(lib.load(dir).agents.Research) > 0);
});

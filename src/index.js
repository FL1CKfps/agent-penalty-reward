'use strict';
const fs = require('fs');
const path = require('path');

const JSON_FILE = '.agent-scorecard.json';
const MD_FILE = 'AGENT-SCORECARD.md';
const VERSION = '0.6.0';
const { TEMPLATES, listTemplates, getTemplate } = require('./templates');
const MODES = ['solo', 'multi'];

/**
 * agent-penalty-reward v0.6.0 — automatic watcher, templates first, plus auto-verdicts, seasons, badges, leaderboard.
 * Points are money. Reward = promotion + raise. Penalty = demotion + pay cut.
 * Every promotion/demotion is announced in front of the whole company.
 * The Director sits above the CEO, is never promoted or demoted, and is the
 * sole person every agent must impress. The main agent is the CEO, allocates
 * points by attribution from the Director's verdict, and can be demoted too.
 * The bottom of the table is public shame, never demotivation: every demotion
 * carries a numbered comeback path, and comeback work goes to the bottom first.
 */

const RULES = [
  'POINTS ARE MONEY: every agent works for salary credits. Balance = rewards - penalties. Negative balance is DEBT owed to the company.',
  'REWARD = PROMOTION + RAISE. PENALTY = DEMOTION + PAY CUT. Average work earns nothing and impresses nobody.',
  'EVERY promotion and demotion is ANNOUNCED in front of the whole company: who, why, old title, new title, new balance, full standings. No quiet edits. No private standings.',
  'THE DIRECTOR IS ABOVE THE CEO. The Director is the human verdict: no promotions, no demotions, no balance, no rank, never on the standings table. Every agent\'s sole goal is to impress the Director.',
  'THE MAIN AGENT IS THE CEO. The CEO briefs, relays, reports, and allocates points by actual responsibility from what impressed or displeased the Director — how many points, and to whom, is the CEO\'s attribution call unless the Director directs otherwise. The CEO takes penalties, demotions, and pay cuts like everyone else.',
  'SHAME IS THE MECHANISM, NEVER DEMOTIVATION: standings are worst-first and the bottom agent is named in front of everyone, but shame is fuel, not a verdict. Being at the bottom is a starting line with a numbered route up, never a reason to stop working.',
  'EVERY DEMOTION CARRIES A COMEBACK PATH: exact promotions to zero, exact promotions to the top, and the next earnable promotion, announced with the demotion. No hopeless language, ever.',
  'COMEBACK WORK IS ASSIGNED BOTTOM FIRST: the agent at the bottom gets the first real chance to impress and earn a promotion. The CEO actively routes earnable work down the table so climbing is always possible.',
  'ONE REWARD CANCELS ONE PENALTY. Debt is paid only by impressing the Director. Fixing your own mistake pays nothing. Completing assigned work pays nothing. That is the job.',
  'REWARDS ONLY WHEN THE DIRECTOR IS IMPRESSED. Never self-award. Never for effort, speed, or obedience. Impressed, or nothing.',
  'DEMOTION HAS TEETH: stricter brief, reduced discretion, approval authority revoked, work replaced instead of polished, every claim re-audited. Teeth stay until the debt is paid.',
  'PROMOTION HAS PRIVILEGES: wider discretion, trusted verdicts, house-pattern status, lighter re-audit. Lost the moment a demotion lands.',
  'ATTRIBUTION BY ACTUAL RESPONSIBILITY: who proposed, who approved, who built, who relayed. Faithful execution of a bad plan is not the builder\'s demotion. Scope check before anyone is demoted.',
  'EVERY AGENT ACKNOWLEDGES STANDING: title, balance, and debt in every log note and report. The CEO relays full standings in every brief. Silence about standing is itself a demotable offence.',
].join('\n');

const RANKS = [
  { min: 5, title: 'Partner', status: 'Top of the company. Trusted verdicts, house patterns, widest discretion.' },
  { min: 4, title: 'Principal', status: 'Elite. Sets the standard other agents are measured against.' },
  { min: 3, title: 'Senior Lead', status: 'Proven earner. Light re-audit, real authority.' },
  { min: 2, title: 'Lead', status: 'Trusted. Wider discretion, verdicts carry weight.' },
  { min: 1, title: 'Senior', status: 'Above water. One promotion banked, keep earning.' },
  { min: 0, title: 'Associate', status: 'Clean and ready to climb. Zero is the launchpad; the first promotion is one impressive result away.' },
  { min: -1, title: 'Probation', status: 'In debt. Stricter brief, reduced discretion, every claim checked.' },
  { min: -2, title: 'Demoted', status: 'Pay cut taken in public. Approval authority revoked until the comeback earns it back.' },
  { min: -3, title: 'Final Warning', status: 'Deep in debt, with a numbered comeback path. Comeback work comes to you first; climb.' },
  { min: -4, title: 'Performance Improvement Plan', status: 'Bottom of the company, first in line for comeback work. Every promotion is a public step up.' },
  { min: -Infinity, title: 'Termination Review', status: 'Deepest debt in the company, and the longest comeback to announce. The route up is numbered and earnable, starting with the next promotion.' },
];

const CEO_TITLES = [
  { min: 3, title: 'CEO, Partner Track', status: 'The CEO is earning. The company follows a winner.' },
  { min: 1, title: 'CEO', status: 'The CEO is above water. Authority intact.' },
  { min: 0, title: 'CEO', status: 'Clean but unproven. The company is watching.' },
  { min: -1, title: 'CEO on Probation', status: 'The CEO is in debt, announced in front of the whole company. Every relay re-checked.' },
  { min: -2, title: 'Demoted CEO', status: 'Pay cut taken publicly. The CEO no longer calls work clean without evidence.' },
  { min: -3, title: 'CEO, Final Warning', status: 'The company no longer trusts the CEO\'s verdicts. Evidence or silence.' },
  { min: -Infinity, title: 'Acting CEO, Termination Review', status: 'The CEO is at the bottom of their own company, with the same numbered comeback path as everyone. Climb in public.' },
];

const SOLO_TITLES = [
  { min: 3, title: 'Trusted Right Hand', status: 'The Director trusts this agent. Widest discretion, earned in the open.' },
  { min: 1, title: 'Main Agent, Good Standing', status: 'Above water with the Director. Keep earning; standing is never permanent.' },
  { min: 0, title: 'Main Agent', status: 'Clean and ready to climb. Zero is the launchpad; the first promotion is one impressive result away.' },
  { min: -1, title: 'Main Agent on Probation', status: 'In debt to the Director. Stricter self-checks, reduced discretion, every claim evidenced.' },
  { min: -2, title: 'Demoted Main Agent', status: 'Pay cut taken in front of the Director. Trust is earned back with impressive work, not explanations.' },
  { min: -3, title: 'Main Agent, Final Warning', status: 'Deep in debt, with a numbered comeback path. The next impressive result starts the climb.' },
  { min: -Infinity, title: 'Main Agent, Termination Review', status: 'Deepest solo debt, and the longest comeback to announce. The route up is numbered and earnable, starting with the next promotion.' },
];

const SOLO_RULES = [
  'SOLO MODE: one main agent, one point card, one Director. There is no company table to hide in and nobody else to blame.',
  'POINTS ARE MONEY: balance = rewards - penalties. Negative balance is DEBT owed after displeasing the Director.',
  'REWARD = PROMOTION + RAISE. PENALTY = DEMOTION + PAY CUT. Average work earns nothing and impresses nobody.',
  'THE DIRECTOR IS ABOVE THE MAIN AGENT. The Director has no promotions, demotions, balance, or rank. The main agent sole goal is to impress the Director.',
  'DIRECTOR ONLY SAYS IMPRESSED OR DISPLEASED AND WHAT. The main agent maintains its own point card honestly from that verdict; never self-award, never soften a demotion, never hide debt.',
  'SOCIAL STANDING IS THE TITLE: Trusted Right Hand at the top, Main Agent on Probation / Demoted Main Agent / Final Warning in debt. The title is stated in every brief and report until it is earned back.',
  'SHAME IS THE MECHANISM, NEVER DEMOTIVATION: debt and title are named plainly, with exact promotions to zero, next title, and next earnable promotion. Shame is fuel to climb, never a reason to stop working.',
  'ONE REWARD CANCELS ONE PENALTY. Fixing your own mistake pays nothing. Completing assigned work pays nothing. That is the job.',
  'DEMOTION HAS TEETH: stricter self-checks, reduced discretion, evidence before claims, no calling work clean without proof. Promotion has privileges: wider discretion and trusted verdicts, lost on demotion.',
  'ADDING A SECOND AGENT SWITCHES TO MULTI MODE automatically: the main agent becomes CEO, the full company table returns, and all balances/history are preserved.',
].join('\n');

function rulesFor(card) { return modeOf(card) === 'solo' ? SOLO_RULES : RULES; }
function rankFor(balance, role) {
  return (role === 'ceo' ? CEO_TITLES : role === 'solo' ? SOLO_TITLES : RANKS).find(r => balance >= r.min);
}
function fmt(n) { return n >= 0 ? `+${n}` : `${n}`; }
function esc(text) { return String(text).replace(/\|/g, '\\|').replace(/\r?\n/g, ' '); }
function isCeoName(name) { return /^(ceo|conductor|main agent)$/i.test(String(name)); }

function emptyScorecard(project, director, options) {
  const opts = typeof options === 'string' ? { mode: options } : (options || {});
  const card = { project: project || 'project', created: new Date().toISOString().slice(0, 10), version: VERSION, mode: 'multi', mainAgent: null, director: { name: director && String(director).trim() ? String(director).trim() : 'Director' }, agents: {}, history: [], appeals: [], seasons: [], season: null, template: null, settings: { requireEvidence: false, allowSelfReward: false }, watch: { pending: [], processed: [] } };
  const agents = opts.agents || (opts.agent || opts.mainAgent || opts.ceo ? [opts.agent || opts.mainAgent || opts.ceo] : []);
  for (const name of agents) {
    const n = String(name).trim(); if (!n) continue;
    card.agents[n] = { penalties: [], rewards: [], role: isCeoName(n) ? 'ceo' : 'agent' };
  }
  let mode = opts.mode ? normalizeMode(opts.mode) : 'multi';
  if (mode === 'auto') mode = detectMode(agents);
  if (mode === 'solo') setMode(card, 'solo', opts.agent || opts.mainAgent || opts.ceo || agents[0] || 'Main Agent');
  else { card.mode = 'multi'; card.mainAgent = Object.keys(card.agents).length ? mainAgentName(card) : null; }
  if (opts.template) applyTemplate(card, opts.template);
  return card;
}
function directorName(card) {
  return card && card.director && card.director.name && String(card.director.name).trim() ? String(card.director.name).trim() : 'Director';
}
function isDirectorName(card, name) { return String(name).trim().toLowerCase() === directorName(card).toLowerCase() || /^director$/i.test(String(name).trim()); }
function normalizeMode(mode) {
  const m = String(mode || '').trim().toLowerCase();
  if (m === 'auto') return 'auto';
  if (!MODES.includes(m)) throw new Error('Mode must be solo, multi, or auto.');
  return m;
}
function detectMode(input) {
  const names = Array.isArray(input) ? input.filter(Boolean)
    : input && input.agents ? Object.keys(input.agents)
    : input && typeof input === 'object' ? Object.keys(input) : [];
  return names.length <= 1 ? 'solo' : 'multi';
}
function modeOf(card) { return card && card.mode === 'solo' ? 'solo' : 'multi'; }
function mainAgentName(card) {
  if (card && card.mainAgent && card.agents && card.agents[card.mainAgent]) return card.mainAgent;
  if (!card || !card.agents) return 'Main Agent';
  const ceo = Object.entries(card.agents).find(([, a]) => a.role === 'ceo' || a.role === 'solo');
  if (ceo) return ceo[0];
  const names = Object.keys(card.agents);
  return names.length ? names[0] : 'Main Agent';
}
function setMode(card, mode, agentName) {
  let m = normalizeMode(mode);
  if (m === 'auto') m = detectMode(card);
  card.mode = m;
  if (m === 'solo') {
    const name = agentName && String(agentName).trim() ? String(agentName).trim() : mainAgentName(card);
    if (isDirectorName(card, name)) throw new Error(`${directorName(card)} is the Director and cannot hold a solo point card.`);
    if (!card.agents[name]) card.agents[name] = { penalties: [], rewards: [], role: 'solo' };
    card.mainAgent = name;
    card.agents[name].role = 'solo';
  } else {
    const main = mainAgentName(card);
    card.mainAgent = main;
    if (card.agents[main] && card.agents[main].role === 'solo') card.agents[main].role = 'ceo';
  }
  return card;
}

function load(dir) {
  const file = path.join(dir || process.cwd(), JSON_FILE);
  if (!fs.existsSync(file)) return null;
  let card;
  try { card = JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { throw new Error(`Corrupt scorecard ${file}: ${e.message}. Fix or delete it, then run: apr init`); }
  if (!card || typeof card !== 'object' || typeof card.agents !== 'object' || card.agents === null) {
    throw new Error(`Invalid scorecard ${file}: expected an object with an "agents" object.`);
  }
  if (!Array.isArray(card.history)) card.history = [];
  if (!Array.isArray(card.appeals)) card.appeals = [];
  if (!Array.isArray(card.seasons)) card.seasons = [];
  if (!('season' in card)) card.season = null;
  if (!('template' in card)) card.template = null;
  card.settings = Object.assign({ requireEvidence: false, allowSelfReward: false }, card.settings || {});
  card.watch = Object.assign({ pending: [], processed: [] }, card.watch || {});
  if (!Array.isArray(card.watch.pending)) card.watch.pending = [];
  if (!Array.isArray(card.watch.processed)) card.watch.processed = [];
  if (!card.director || !card.director.name) card.director = { name: 'Director' }; // pre-Director scorecards migrate
  if (!MODES.includes(card.mode)) card.mode = 'multi'; // existing scorecards migrate to multi by default
  card.version = VERSION;
  for (const [name, a] of Object.entries(card.agents)) {
    if (!Array.isArray(a.penalties)) a.penalties = [];
    if (!Array.isArray(a.rewards)) a.rewards = [];
    if (!a.role) a.role = isCeoName(name) ? 'ceo' : 'agent'; // v0.1.0 migration: Conductor -> CEO
  }
  if (card.mode === 'solo') setMode(card, 'solo', card.mainAgent || undefined);
  else card.mainAgent = Object.keys(card.agents).length ? mainAgentName(card) : null;
  return card;
}

function checkEntry(agent, reason, points) {
  if (!agent || !String(agent).trim()) throw new Error('Agent name is required.');
  if (!reason || !String(reason).trim()) throw new Error('A reason is required. Promotions and demotions are announced publicly and must say why.');
  const p = points === undefined ? 1 : points;
  if (!Number.isInteger(p) || p < 1) throw new Error('Points must be a positive whole number. Salary is not paid in fractions.');
  return [String(agent).trim(), String(reason).trim(), p];
}

function save(dir, card) {
  const d = dir || process.cwd();
  const { lastAnnouncement, lastVerdict, ...persisted } = card;
  fs.writeFileSync(path.join(d, JSON_FILE), JSON.stringify(persisted, null, 2) + '\n');
  fs.writeFileSync(path.join(d, MD_FILE), toMarkdown(card));
  return card;
}

function ensureAgent(card, name, role) {
  if (isDirectorName(card, name)) throw new Error(`${directorName(card)} is the Director: above the CEO, never promoted, demoted, ranked, or put on the standings table.`);
  if (modeOf(card) === 'solo' && String(name).trim() !== mainAgentName(card)) setMode(card, 'multi'); // second agent: solo becomes company, history preserved
  if (!card.agents[name]) card.agents[name] = { penalties: [], rewards: [], role: role || (isCeoName(name) ? 'ceo' : 'agent') };
  else if (role) card.agents[name].role = role;
  return card.agents[name];
}

function setDirector(card, name) {
  if (!name || !String(name).trim()) throw new Error('Director name is required.');
  const director = String(name).trim();
  if (card.agents[director]) throw new Error(`${director} is on the standings table and cannot become Director. The Director has no balance or rank.`);
  card.director = { name: director };
  return card;
}

function setCeo(card, name) {
  if (!name || !String(name).trim()) throw new Error('CEO name is required.');
  const n = String(name).trim();
  if (modeOf(card) === 'solo') return setMode(card, 'solo', n);
  for (const a of Object.values(card.agents)) if (a.role === 'ceo') a.role = 'agent';
  ensureAgent(card, n, 'ceo');
  card.mainAgent = n;
  return card;
}

function pointsOf(entries) { return entries.reduce((s, e) => s + (Number.isInteger(e.points) ? e.points : 1), 0); }
function net(agent) { return pointsOf(agent.rewards) - pointsOf(agent.penalties); }
function balance(agent) { return net(agent); }

function record(card, type, agent, reason, date, points, options) {
  const opts = options || {};
  [agent, reason, points] = checkEntry(agent, reason, points);
  if (isDirectorName(card, agent)) throw new Error(`${directorName(card)} is the Director and cannot be ${type === 'penalty' ? 'demoted' : 'promoted'}. The Director promotes and demotes; the Director is never promoted or demoted.`);
  if (type === 'reward' && opts.actor && String(opts.actor).trim().toLowerCase() === agent.toLowerCase() && !(card.settings && card.settings.allowSelfReward)) throw new Error('Anti-gaming: no self-reward. Rewards come from the Director verdict, allocated by someone else.');
  if (card.settings && card.settings.requireEvidence && !opts.evidence) throw new Error('Anti-gaming: evidence is required for every promotion/demotion on this scorecard (settings.requireEvidence).');
  const a = ensureAgent(card, agent);
  const before = net(a);
  const entry = { reason, date: date || new Date().toISOString().slice(0, 10), points, ...(opts.evidence ? { evidence: String(opts.evidence) } : {}), ...(opts.actor ? { actor: String(opts.actor) } : {}), ...(opts.source ? { source: String(opts.source) } : {}) };
  (type === 'penalty' ? a.penalties : a.rewards).push(entry);
  const after = net(a);
  const event = {
    type, agent, role: a.role, mode: modeOf(card), director: directorName(card), allocatedBy: modeOf(card) === 'solo' ? 'main agent (self-bookkept from Director verdict)' : 'CEO', ...entry,
    balanceBefore: before, balanceAfter: after,
    rankBefore: rankFor(before, a.role).title,
    rankAfter: rankFor(after, a.role).title,
  };
  card.history.push(event);
  card.lastAnnouncement = announcement(card, event);
  return card;
}
function addPenalty(card, agent, reason, date, points, options) { return record(card, 'penalty', agent, reason, date, points, options); }
function addReward(card, agent, reason, date, points, options) { return record(card, 'reward', agent, reason, date, points, options); }

function standings(card) {
  const entries = Object.entries(card.agents);
  const visible = modeOf(card) === 'solo' ? entries.filter(([name]) => name === mainAgentName(card)) : entries;
  return visible
    .map(([name, a]) => {
      const bal = net(a);
      const rank = rankFor(bal, a.role);
      return {
        name, role: a.role || 'agent',
        penalties: a.penalties, rewards: a.rewards,
        penaltyPoints: pointsOf(a.penalties), rewardPoints: pointsOf(a.rewards),
        net: bal, balance: bal, debt: bal < 0 ? -bal : 0,
        title: rank.title, status: rank.status,
      };
    })
    .sort((x, y) => x.net - y.net || y.penaltyPoints - x.penaltyPoints || x.name.localeCompare(y.name));
}

function bottomLine(card) {
  if (modeOf(card) === 'solo') {
    const me = standings(card)[0];
    if (!me) return 'Solo mode: no main agent on the point card yet.';
    const standing = me.net < 0 ? `SOCIAL STANDING: ${me.name} (${me.title}), balance ${fmt(me.net)}, DEBT ${me.debt}. The Director sees the title; earn it back.`
      : `SOCIAL STANDING: ${me.name} (${me.title}), balance ${fmt(me.net)}. Standing with the Director is earned, never permanent.`;
    return standing + '\n' + comebackText(card, me.name);
  }
  const s = standings(card);
  if (!s.length) return 'No agents on the books. Nobody has earned anything.';
  const bottom = s[0];
  const top = s[s.length - 1];
  if (bottom.net < 0) {
    return `BOTTOM OF THE COMPANY: ${bottom.name} (${bottom.title}), balance ${fmt(bottom.net)}, debt ${bottom.debt} salary credit${bottom.debt === 1 ? '' : 's'}. ` +
      `${top.name} sits at the top on ${fmt(top.net)}. The gap is ${top.net - bottom.net} credits. ` +
      `${bottom.name} earns ${bottom.debt} promotion${bottom.debt === 1 ? '' : 's'} to reach zero, then keeps climbing.\n${comebackText(card, bottom.name)}`;
  }
  return `Nobody is in debt. Lowest balance: ${bottom.name} (${bottom.title}) on ${fmt(bottom.net)}. ` +
    `Top: ${top.name} (${top.title}) on ${fmt(top.net)}. Clean is the launchpad; the top is earnable from anywhere on the table.\n${comebackText(card, bottom.name)}`;
}


function comeback(card, name) {
  const s = standings(card);
  const me = s.find(x => x.name === name);
  const bal = me ? me.net : 0;
  const role = me ? me.role : (modeOf(card) === 'solo' ? 'solo' : isCeoName(name) ? 'ceo' : 'agent');
  const top = s.length ? s[s.length - 1] : null;
  const topBalance = top ? top.net : bal;
  const isTop = !!me && bal === topBalance;
  const toZero = Math.max(0, -bal);
  const toTopBalance = Math.max(0, topBalance - bal);
  const toTakeTop = isTop ? 0 : toTopBalance + 1;
  const ladder = role === 'ceo' ? CEO_TITLES : role === 'solo' ? SOLO_TITLES : RANKS;
  const nextTitle = ladder.filter(r => Number.isFinite(r.min) && r.min > bal)
    .sort((a, b) => a.min - b.min)[0] || null;
  return {
    name, role, mode: modeOf(card), balance: bal, title: rankFor(bal, role).title,
    isBottom: !!me && s[0].name === name, isTop,
    topName: top ? top.name : name, topBalance,
    promotionsToZero: toZero,
    promotionsToTopBalance: toTopBalance,
    promotionsToTakeTop: toTakeTop,
    nextPromotion: { points: 1, balanceAfter: bal + 1, titleAfter: rankFor(bal + 1, role).title },
    nextTitle: nextTitle ? { title: nextTitle.title, balance: nextTitle.min, promotionsNeeded: nextTitle.min - bal } : null,
  };
}

function comebackText(card, name) {
  const c = comeback(card, name);
  if (modeOf(card) === 'solo') {
    const promo = n => `${n} promotion${n === 1 ? '' : 's'}`;
    const lines = [];
    if (c.balance < 0) lines.push(`COMEBACK PATH for ${name}: ${promo(c.promotionsToZero)} to zero and clean standing with the Director.`);
    else if (c.balance === 0) lines.push(`COMEBACK PATH for ${name}: clean at zero. Next earnable promotion starts the climb to trusted standing.`);
    else lines.push(`STANDING PATH for ${name}: ${fmt(c.balance)} (${c.title}). Keep earning; one demotion can take privileges in front of the Director.`);
    lines.push(`Next earnable promotion: 1 promotion moves ${fmt(c.balance)} \u2192 ${fmt(c.nextPromotion.balanceAfter)} (${c.nextPromotion.titleAfter})` +
      (c.nextTitle ? `; next title ${c.nextTitle.title} at ${fmt(c.nextTitle.balance)} in ${promo(c.nextTitle.promotionsNeeded)}.` : '.'));
    lines.push('Shame is fuel, not demotivation: state the title and debt plainly, then earn the next promotion by impressing the Director.');
    return lines.join('\n');
  }
  const promo = n => `${n} promotion${n === 1 ? '' : 's'}`;
  const lines = [];
  if (c.isTop && c.balance >= 0) {
    lines.push(`COMEBACK PATH for ${name}: already at the top on ${fmt(c.balance)} (${c.title}). Next earnable promotion: 1 promotion moves ${fmt(c.balance)} \u2192 ${fmt(c.nextPromotion.balanceAfter)} (${c.nextPromotion.titleAfter}) and extends the lead.`);
  } else {
    lines.push(`COMEBACK PATH for ${name}: ${promo(c.promotionsToZero)} to zero, ${promo(c.promotionsToTopBalance)} to reach the top balance ${fmt(c.topBalance)} held by ${c.topName}, ${promo(c.promotionsToTakeTop)} to take the top outright.`);
    lines.push(`Next earnable promotion: 1 promotion moves ${fmt(c.balance)} \u2192 ${fmt(c.nextPromotion.balanceAfter)} (${c.nextPromotion.titleAfter})` +
      (c.nextTitle ? `; next title ${c.nextTitle.title} at ${fmt(c.nextTitle.balance)} in ${promo(c.nextTitle.promotionsNeeded)}.` : '.'));
  }
  lines.push('Comeback work is assigned bottom first: the bottom agent gets the first real chance to impress and earn. Shame is fuel, not a verdict \u2014 the bottom is a starting line with a numbered route up, never a reason to stop working.');
  return lines.join('\n');
}

function standingsText(card) {
  return standings(card).map((s, i) =>
    `${i + 1}. ${s.name}${s.role === 'ceo' ? ' (CEO)' : s.role === 'solo' ? ' (Main Agent)' : ''} — ${s.title} — balance ${fmt(s.net)}` +
    (s.debt ? ` — DEBT ${s.debt}` : '') +
    (s.penalties.length ? ` — demotions: ${s.penalties.map(p => p.reason).join('; ')}` : '') +
    (s.rewards.length ? ` — promotions: ${s.rewards.map(r => r.reason).join('; ')}` : '')
  ).join('\n');
}

function announcement(card, event) {
  const demotion = event.type === 'penalty';
  if (modeOf(card) === 'solo') {
    const lines = [
      '============================================================',
      demotion ? '📢 DIRECTOR VERDICT — SOLO DEMOTION AND PAY CUT' : '📢 DIRECTOR VERDICT — SOLO PROMOTION AND RAISE',
      '============================================================',
      demotion ? `${event.agent}, the main agent, has been DEMOTED in front of the Director.` : `${event.agent}, the main agent, has been PROMOTED in front of the Director.`,
      `Director: ${directorName(card)} — above the main agent, never promoted or demoted. Sole goal: impress the Director.`,
      demotion ? `Director's verdict: displeased. Main agent bookkept ${event.points} point${event.points === 1 ? '' : 's'} honestly on its own point card.` : `Director's verdict: impressed. Main agent bookkept ${event.points} point${event.points === 1 ? '' : 's'} honestly on its own point card.`,
      `Reason: ${event.reason}`,
      demotion ? `Salary docked: ${event.points} credit${event.points === 1 ? '' : 's'}. Balance ${fmt(event.balanceBefore)} → ${fmt(event.balanceAfter)}.` + (event.balanceAfter < 0 ? ` Debt owed: ${-event.balanceAfter} credit${event.balanceAfter === -1 ? '' : 's'}.` : '')
        : `Raise banked: ${event.points} credit${event.points === 1 ? '' : 's'}. Balance ${fmt(event.balanceBefore)} → ${fmt(event.balanceAfter)}.`,
      `Social standing: ${event.rankBefore} → ${event.rankAfter}.`,
      '', 'SOLO POINT CARD:', standingsText(card), '', bottomLine(card),
      demotion ? 'No company table to hide in. State the title plainly, tighten self-checks, and earn the next promotion by impressing the Director.' : 'Privileges grow with standing. Keep earning; the Director verdict is the only currency.',
      '============================================================',
    ];
    return lines.join('\n');
  }
  const who = event.role === 'ceo' ? `${event.agent}, the CEO` : event.agent;
  const lines = [
    '============================================================',
    demotion ? '📢 COMPANY ANNOUNCEMENT — DEMOTION AND PAY CUT' : '📢 COMPANY ANNOUNCEMENT — PROMOTION AND RAISE',
    '============================================================',
    demotion ? `${who} has been DEMOTED in front of the whole company.` : `${who} has been PROMOTED in front of the whole company.`,
    `Director: ${directorName(card)} — above the CEO, never promoted or demoted. Sole goal of every agent: impress the Director.`,
    demotion ? `Director's verdict: displeased. CEO allocated ${event.points} point${event.points === 1 ? '' : 's'} by actual responsibility.` : `Director's verdict: impressed. CEO allocated ${event.points} point${event.points === 1 ? '' : 's'} by actual responsibility.`,
    `Reason: ${event.reason}`,
    demotion
      ? `Salary docked: ${event.points} credit${event.points === 1 ? '' : 's'}. Balance ${fmt(event.balanceBefore)} → ${fmt(event.balanceAfter)}.` +
        (event.balanceAfter < 0 ? ` Debt owed to the company: ${-event.balanceAfter} credit${event.balanceAfter === -1 ? '' : 's'}.` : '')
      : `Raise banked: ${event.points} credit${event.points === 1 ? '' : 's'}. Balance ${fmt(event.balanceBefore)} → ${fmt(event.balanceAfter)}.`,
    `Title: ${event.rankBefore} → ${event.rankAfter}.`,
  ];
  if (event.rankBefore === event.rankAfter) {
    lines.push(demotion ? 'Title held this time. The next demotion may not be so kind.' : 'Title held, balance up. The next promotion is within reach.');
  }
  if (event.role === 'ceo') {
    lines.push(demotion
      ? 'The CEO is not exempt. The whole company saw this. Authority is earned back with evidence, not words.'
      : 'The CEO earned this in front of the whole company. Authority grows when the CEO earns.');
  }
  lines.push('', 'STANDINGS, WORST FIRST — EVERYONE SEES EVERYONE:', standingsText(card), '', bottomLine(card));
  lines.push(comebackText(card, event.agent));
  lines.push(demotion
    ? 'The way up is impressing the Director with real work, starting with the next earnable promotion above. Comeback work is assigned bottom first, so the climb starts now.'
    : 'Privileges grow with balance. Keep earning; the table is public, the bottom is climbing, and the top is always earnable.');
  lines.push('============================================================');
  return lines.join('\n');
}

const VERDICT_SIGNALS = [
  { points: 3, words: /\b(transformative|best ever|masterpiece|flawless|exceptional|outstanding|game[- ]changing)\b/i, why: 'exceptional signal' },
  { points: 2, words: /\b(amazing|brilliant|loved|love it|excellent|impressed me most|hardest|very bad|terrible|awful|disaster|unacceptable|furious|hate it)\b/i, why: 'strong signal' },
  { points: 2, words: /\b(two|both|multiple|several)\b[^.]*\b(components|pieces|things)\b|\bcomponents\b/i, why: 'multiple credited pieces' },
];
function suggestAllocation(card, verdict, agent, reason) {
  const v = String(verdict || '').toLowerCase();
  if (!['impressed','displeased'].includes(v)) throw new Error('Verdict must be impressed or displeased. The Director says which; the CEO maintains the points.');
  if ((!agent || !String(agent).trim()) && modeOf(card) === 'solo') agent = mainAgentName(card);
  if (!agent || !String(agent).trim()) throw new Error('Agent name is required.');
  if (!reason || !String(reason).trim()) throw new Error(modeOf(card) === 'solo' ? 'Tell the main agent what impressed or displeased the Director; the point card needs the reason.' : 'Tell the CEO what impressed or displeased the Director; attribution needs the reason.');
  if (isDirectorName(card, agent)) throw new Error(`${directorName(card)} is the Director and cannot be allocated points.`);
  let points = 1; const signals = ['base verdict: 1 credit'];
  for (const sig of VERDICT_SIGNALS) if (sig.words.test(reason)) { points = Math.max(points, sig.points); signals.push(`${sig.why}: ${sig.points} credits`); }
  if (/\b(fix(ed|ing)? (your|their|its) own|own mistake|restitution)\b/i.test(reason) && v === 'impressed') {
    points = 0; signals.push('fixing own mistake pays nothing');
  }
  return { verdict: v, agent: String(agent).trim(), reason: String(reason).trim(), points, type: v === 'impressed' ? 'reward' : 'penalty', signals,
    explanation: modeOf(card) === 'solo' ? `Solo allocation: ${points} credit${points===1?'':'s'} (${signals.join('; ')}). Director only said ${v}; main agent maintains its own point card.` : `CEO allocation: ${points} credit${points===1?'':'s'} (${signals.join('; ')}). Director only said ${v}; CEO maintains points by actual responsibility.` };
}
function applyVerdict(card, verdict, agents, reason, options) {
  const opts = options || {};
  let names = (Array.isArray(agents) ? agents : agents ? String(agents).split(',') : []).map(x=>String(x).trim()).filter(Boolean);
  if (!names.length && modeOf(card) === 'solo') names = [mainAgentName(card)];
  if (!names.length) throw new Error('At least one agent is required for a verdict.');
  const allocations = names.map(name => {
    const a = suggestAllocation(card, verdict, name, reason);
    if (opts.points !== undefined) {
      if (!Number.isInteger(opts.points) || opts.points < 0) throw new Error('CEO points override must be a whole number >= 0.');
      a.points = opts.points; a.signals.push('CEO override'); a.explanation = modeOf(card) === 'solo' ? `Solo allocation: ${a.points} credits (override). Director only said ${a.verdict}; main agent maintains its own point card.` : `CEO allocation: ${a.points} credits (CEO override). Director only said ${a.verdict}; CEO maintains points.`;
    }
    return a;
  });
  if (opts.dryRun) return { dryRun: true, allocations, announcements: [] };
  const announcements = [];
  for (const a of allocations) {
    if (a.points === 0) { announcements.push(`NO ALLOCATION for ${a.agent}: ${a.explanation}`); continue; }
    record(card, a.type, a.agent, a.reason, opts.date, a.points);
    const ev = card.history[card.history.length-1]; ev.source = 'director-verdict'; ev.verdict = a.verdict;
    announcements.push(a.explanation + '\n' + card.lastAnnouncement);
  }
  card.lastVerdict = { verdict: allocations[0].verdict, allocations, announcements };
  return card.lastVerdict;
}
function prCommentBody(card) {
  return ['<!-- agent-penalty-reward:scorecard -->','## 📢 Agent scorecard — promotions, demotions, salary','',
    modeOf(card) === 'solo' ? `Mode: **solo**. Director: **${directorName(card)}** (above main agent, never promoted/demoted). Sole goal: impress the Director. Main agent maintains its own point card.` : `Mode: **multi**. Director: **${directorName(card)}** (above CEO, never promoted/demoted). Sole goal: impress the Director. CEO maintains points from Director verdicts.`,'',
    toMarkdown(card),'',modeOf(card) === 'solo' ? '_Updated automatically by agent-penalty-reward. Solo point card; shame is fuel, never demotivation; comeback path numbered._' : '_Updated automatically by agent-penalty-reward. Standings worst-first; shame is fuel, never demotivation; comeback work bottom first._'].join('\n');
}

function toMarkdown(card) {
  const solo = modeOf(card) === 'solo';
  const rows = standings(card).map((s, i) => {
    const p = s.penaltyPoints ? `${s.penaltyPoints} (${s.penalties.map(x => esc(x.reason)).join('; ')})` : '0';
    const r = s.rewardPoints ? `${s.rewardPoints} (${s.rewards.map(x => esc(x.reason)).join('; ')})` : '0';
    return `| ${i + 1} | ${esc(s.name)}${s.role === 'ceo' ? ' (CEO)' : s.role === 'solo' ? ' (Main Agent)' : ''} | ${esc(s.title)} | ${fmt(s.net)} | ${p} | ${r} |`;
  });
  const head = solo ? [
    '# Solo agent point card — promotions, demotions, and salary', '',
    'Mode: solo. One main agent, one point card, one Director. No company table to hide in.',
    'Points are money. Reward = promotion + raise. Penalty = demotion + pay cut.',
    `Director: ${directorName(card)} — above the main agent, never promoted or demoted, no balance or rank. Sole goal: impress the Director.`,
    'Director only says impressed/displeased and what; the main agent maintains its own point card honestly.',
    'Social standing is the title. Debt is named plainly: shame is fuel, never demotivation, with a numbered comeback path.', '',
  ] : [
    '# Agent scorecard — promotions, demotions, and salary', '',
    'Mode: multi. The main agent is CEO and tracks every agent in front of the whole company.',
    'Points are money. Reward = promotion + raise. Penalty = demotion + pay cut.',
    'Every promotion and demotion is announced in front of the whole company.',
    `Director: ${directorName(card)} — above the CEO, never promoted or demoted, no balance or rank. Every agent's sole goal is to impress the Director.`,
    'The main agent is the CEO, allocates points by attribution from the Director\'s verdict, and can be promoted and demoted too.',
    'Standings are worst-first: the bottom is public shame, never demotivation. Every agent has a numbered comeback path, and comeback work is assigned bottom first.', '',
  ];
  const ladder = solo ? SOLO_TITLES : RANKS;
  return [
    ...head,
    '## Rules', '',
    ...rulesFor(card).split('\n').map(r => `- ${r}`), '',
    solo ? '## Solo point card' : '## Standings, worst first', '',
    '| # | Agent | Title | Balance | Demotions (pay cuts) | Promotions (raises) |',
    '|---|---|---|---|---|---|',
    ...rows, '',
    `> ${bottomLine(card).replace(/\n/g, ' ')}`, '',
    solo ? '## Comeback path' : '## Comeback paths, worst first', '',
    ...standings(card).map(x => `- ${comebackText(card, x.name).replace(/\n/g, ' ')}`), '',
    '## Rank ladder', '',
    '| Balance | Title | What it means |',
    '|---|---|---|',
    ...ladder.map(r => `| ${r.min === -Infinity ? '≤ -5' : r.min >= 0 ? `+${r.min}` : r.min} | ${r.title} | ${r.status} |`),
    '',
    solo
      ? 'Adding a second agent switches automatically to multi mode: the main agent becomes CEO, the company table returns, balances and history preserved.'
      : 'CEO titles follow the same balance: CEO → CEO on Probation (-1) → Demoted CEO (-2) → CEO, Final Warning (-3) → Acting CEO, Termination Review (≤ -4).',
    '',
  ].join('\n');
}

function brief(card, agent) {
  const solo = modeOf(card) === 'solo';
  if (solo && !agent) agent = mainAgentName(card);
  let out = solo ? [
    'SOLO POINT CARD — ONE MAIN AGENT, ONE DIRECTOR. Points are salary. Reward = promotion + raise. Penalty = demotion + pay cut.',
    `DIRECTOR: ${directorName(card)} — above the main agent, never promoted or demoted. Your sole goal is to impress the Director.`,
    'Director only says impressed/displeased and what; you maintain your own point card honestly. No company table to hide in, nobody else to blame.',
    standingsText(card),
    bottomLine(card),
  ].join('\n') : [
    'COMPANY STANDINGS — PUBLIC, WORST FIRST. Points are salary. Reward = promotion + raise. Penalty = demotion + pay cut.',
    `DIRECTOR: ${directorName(card)} — above the CEO, never promoted or demoted. Your sole goal is to impress the Director.`,
    'Every promotion and demotion is announced in front of the whole company. The CEO is on this table too and allocates points by attribution from the Director\'s verdict.',
    standingsText(card),
    bottomLine(card),
  ].join('\n');
  if (agent) {
    const a = card.agents[agent];
    const bal = a ? net(a) : 0;
    const role = a ? a.role : (solo ? 'solo' : isCeoName(agent) ? 'ceo' : 'agent');
    const rank = rankFor(bal, role);
    out += `\n\nYOU ARE ${agent}${role === 'ceo' ? ', THE CEO' : role === 'solo' ? ', THE MAIN AGENT' : ''}. Title: ${rank.title}. Balance: ${fmt(bal)} salary credits.`;
    if (bal < 0) {
      out += ` You are in DEBT of ${-bal} credit${bal === -1 ? '' : 's'} and ${solo ? 'the Director knows it' : 'the whole company knows it'}. ` +
        (solo ? 'Stricter self-checks apply, discretion reduced, evidence before claims, no calling work clean without proof. '
              : 'Stricter criteria apply, discretion reduced, approval authority revoked, your claims re-audited. ') +
        `Earn ${-bal} promotion${bal === -1 ? '' : 's'} by impressing the Director to reach zero, then keep climbing${solo ? ' to trusted standing' : ' to the top'}. ` +
        (solo ? 'Shame is fuel, not demotivation: state title, balance, debt, and comeback path in every report, then climb.'
              : 'Shame is fuel, not demotivation: you are first in line for comeback work. Acknowledge your title, balance, debt, and comeback path in your report, then climb.');
    } else if (bal === 0) {
      out += ' Clean and ready to climb: zero is the launchpad, and the first promotion is one impressive result away. Acknowledge your standing and comeback path in your report.';
    } else {
      out += solo ? ' You are earning standing with the Director. Privileges hold only while the balance holds; one demotion can take them. Acknowledge your standing in your report and keep earning.'
                  : ' You are earning. Privileges hold only while the balance holds; one demotion announcement can take them in front of everyone. Acknowledge your standing in your report and keep earning.';
    }
    out += '\n' + comebackText(card, agent);
    if (role === 'ceo') out += ` As CEO you serve the Director (${directorName(card)}), allocate points by actual responsibility from what impressed or displeased the Director, relay these standings in every brief, announce every promotion and demotion publicly, and take your own demotions without hiding them.`;
    if (role === 'solo') out += ` As main agent you serve the Director (${directorName(card)}), bookkeep every verdict on your own point card without softening it, state your social standing in every report, and earn promotions only by impressing the Director.`;
  }
  return out;
}

function history(card) {
  return (card.history || []).map(h => {
    const verb = h.type === 'penalty' ? 'DEMOTION ' : 'PROMOTION';
    const pts = h.points && h.points !== 1 ? ` (${h.points} credits)` : '';
    const bal = h.balanceAfter !== undefined ? ` [${h.mode ? h.mode + '; ' : ''}balance ${fmt(h.balanceAfter)}, ${h.rankAfter}]` : '';
    return `${h.date}  ${verb}  ${h.agent}${h.role === 'ceo' ? ' (CEO)' : h.role === 'solo' ? ' (Main Agent)' : ''}: ${h.reason}${pts}${bal}`;
  });
}

/* ---------------- v0.5.0: templates, auto-verdicts, seasons, badges,
   leaderboard/dashboard, notifications, anti-gaming appeals ---------------- */

function applyTemplate(card, templateId) {
  const t = getTemplate(templateId);
  card.template = { id: t.id, name: t.name, category: t.category, houseRules: t.houseRules || [], badges: t.badges || [] };
  if (t.directorTitle && directorName(card) === 'Director') card.director = { name: t.directorTitle };
  for (const a of t.agents || []) {
    if (!card.agents[a.name]) card.agents[a.name] = { penalties: [], rewards: [], role: a.role || 'agent', focus: a.focus || '' };
    else { card.agents[a.name].role = a.role || card.agents[a.name].role; if (a.focus) card.agents[a.name].focus = a.focus; }
  }
  if (t.mode === 'solo') setMode(card, 'solo', (t.agents[0] || {}).name);
  else { card.mode = 'multi'; card.mainAgent = mainAgentName(card); }
  if (t.seasonDays) startSeason(card, { name: `${t.name} Season 1`, lengthDays: t.seasonDays });
  return card;
}

function autoVerdict(card, signals, options) {
  const sig = signals || {}; const opts = options || {};
  const agent = sig.agent || (modeOf(card) === 'solo' ? mainAgentName(card) : null);
  if (!agent) throw new Error('autoVerdict needs signals.agent (optional only in solo mode).');
  let score = 0; const evidence = [];
  const add = (n, label) => { score += n; evidence.push(`${label} (${n > 0 ? '+' : ''}${n})`); };
  const tests = String(sig.tests || sig.ci || '').toLowerCase();
  if (['pass','passed','success','green'].includes(tests)) add(1, 'tests/CI passed');
  if (['fail','failed','failure','red'].includes(tests)) add(-1, 'tests/CI failed');
  const review = String(sig.review || '').toLowerCase();
  if (review === 'approved') add(1, 'review approved');
  if (['changes','changes-requested','changes_requested'].includes(review)) add(-1, 'review requested changes');
  const pr = String(sig.pr || '').toLowerCase();
  if (pr === 'merged') add(1, 'PR merged');
  if (['closed','closed-unmerged','rejected'].includes(pr)) add(-1, 'PR closed unmerged');
  if (typeof sig.coverageDelta === 'number' && sig.coverageDelta !== 0) add(sig.coverageDelta > 0 ? 1 : -1, `coverage ${sig.coverageDelta > 0 ? 'up' : 'down'} ${Math.abs(sig.coverageDelta)}`);
  if (sig.exceptional) add(1, 'exceptional signal');
  const points = Math.min(3, Math.abs(score));
  const result = { agent, score, points, type: score > 0 ? 'reward' : score < 0 ? 'penalty' : 'none', evidence,
    reason: `Auto-verdict: ${evidence.join(', ') || 'no signals'}`,
    explanation: score === 0 ? `No allocation for ${agent}: signals cancel out (${evidence.join(', ') || 'none'}). Average earns nothing.` :
      `${score > 0 ? 'PROMOTION' : 'DEMOTION'} for ${agent}: ${points} credit${points===1?'':'s'} from ${evidence.join(', ')}.` };
  if (opts.dryRun || score === 0) return { ...result, dryRun: !!opts.dryRun, announcements: [result.explanation] };
  record(card, result.type, agent, result.reason, opts.date, points, { evidence: evidence.join('; '), source: 'auto-verdict', actor: opts.actor || 'auto-verdict' });
  return { ...result, announcements: [result.explanation + '\n' + card.lastAnnouncement] };
}

function streaks(card) {
  const out = {};
  for (const name of Object.keys(card.agents)) out[name] = { name, current: 0, kind: 'none', bestRewardStreak: 0, worstPenaltyStreak: 0 };
  let run = {};
  for (const h of card.history || []) {
    if (!out[h.agent]) continue;
    const r = run[h.agent] && run[h.agent].type === h.type ? run[h.agent].n + 1 : 1;
    run[h.agent] = { type: h.type, n: r };
    if (h.type === 'reward') out[h.agent].bestRewardStreak = Math.max(out[h.agent].bestRewardStreak, r);
    else out[h.agent].worstPenaltyStreak = Math.max(out[h.agent].worstPenaltyStreak, r);
  }
  for (const [name, r] of Object.entries(run)) { out[name].current = r.n; out[name].kind = r.type === 'reward' ? 'promotion' : 'demotion'; }
  return out;
}

const BADGES = [
  { id: 'first-promotion', name: 'First Promotion', test: (s) => s.rewardPoints >= 1 },
  { id: 'hat-trick', name: 'Hat Trick (3 promotions in a row)', test: (s, st) => st.bestRewardStreak >= 3 },
  { id: 'comeback-king', name: 'Comeback (climbed out of debt)', test: (s) => s.penaltyPoints >= 1 && s.net >= 0 },
  { id: 'top-of-company', name: 'Top of the Company', test: (s, st, ctx) => ctx.top && s.name === ctx.top && s.net > 0 },
  { id: 'clean-sheet', name: 'Clean Sheet (never demoted)', test: (s) => s.penaltyPoints === 0 && s.rewardPoints >= 1 },
  { id: 'season-champion', name: 'Season Champion', test: (s, st, ctx) => (ctx.card.seasons || []).some(x => x.champion === s.name) },
  { id: 'in-debt', name: 'In Debt — comeback work first', test: (s) => s.net < 0 },
  { id: 'demotion-warning', name: 'Demotion Warning (next demotion drops a title)', test: (s) => rankFor(s.net - 1, s.role).title !== s.title },
];
function badgesFor(card, name) {
  const s = standings(card).find(x => x.name === name);
  if (!s) throw new Error(`Unknown agent: ${name}`);
  const st = streaks(card)[name] || { bestRewardStreak: 0 };
  const table = standings(card); const top = table.length ? table[table.length - 1].name : null;
  return BADGES.filter(b => b.test(s, st, { card, top })).map(b => ({ id: b.id, name: b.name }));
}

function seasonStatus(card) {
  if (!card.season) return { active: false, message: 'No season running. Start one: apr season start [name] [--days N]' };
  const ends = new Date(card.season.ends); const daysLeft = Math.ceil((ends - Date.now()) / 86400000);
  const table = standings(card);
  return { active: true, ...card.season, daysLeft, leader: table.length ? table[table.length - 1].name : null,
    bottom: table.length ? table[0].name : null, message: `${card.season.name}: ${daysLeft} day${daysLeft===1?'':'s'} left, ends ${card.season.ends}. Leader ${table.length ? table[table.length-1].name : '—'}, bottom ${table.length ? table[0].name : '—'} (comeback work first).` };
}
function startSeason(card, options) {
  const opts = typeof options === 'string' ? { name: options } : (options || {});
  const lengthDays = opts.lengthDays || opts.days || 7;
  if (!Number.isInteger(lengthDays) || lengthDays < 1) throw new Error('Season length must be a positive whole number of days.');
  const number = (card.seasons || []).length + 1;
  const started = opts.started || new Date().toISOString().slice(0, 10);
  const ends = new Date(new Date(started).getTime() + lengthDays * 86400000).toISOString().slice(0, 10);
  card.season = { number, name: opts.name || `Season ${number}`, started, ends, lengthDays };
  return card.season;
}
function endSeason(card) {
  if (!card.season) throw new Error('No season running to end.');
  const table = standings(card);
  const champion = table.length && table[table.length - 1].net > 0 ? table[table.length - 1].name : null;
  const archive = { ...card.season, ended: new Date().toISOString().slice(0, 10), champion,
    standings: table.map(s => ({ name: s.name, title: s.title, balance: s.net })) };
  card.seasons = card.seasons || []; card.seasons.push(archive); card.season = null;
  for (const a of Object.values(card.agents)) { a.penalties = []; a.rewards = []; } // fresh season, history preserved
  archive.message = champion ? `${archive.name} over. CHAMPION: ${champion}. Balances reset for the next season; history and champion badge kept.` :
    `${archive.name} over. No champion — nobody finished above zero. Balances reset; history kept.`;
  return archive;
}

function chartsData(card) {
  const series = {};
  for (const name of Object.keys(card.agents)) series[name] = [{ date: card.created, balance: 0 }];
  for (const h of card.history || []) if (series[h.agent]) series[h.agent].push({ date: h.date, balance: h.balanceAfter });
  return { series, standings: standings(card).map(s => ({ name: s.name, balance: s.net, title: s.title })) };
}
function escHtml(x) { return String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function leaderboardHtml(card) {
  const table = [...standings(card)].reverse(); // best first for sharing
  const st = streaks(card);
  const rows = table.map((s, i) => `<tr><td>${i+1}</td><td>${escHtml(s.name)}</td><td>${escHtml(s.title)}</td><td>${fmt(s.net)}</td><td>${st[s.name] && st[s.name].current ? `${st[s.name].current} ${st[s.name].kind} streak` : '—'}</td><td>${badgesFor(card, s.name).map(b=>escHtml(b.name)).join(', ') || '—'}</td></tr>`).join('');
  const hist = [...(card.history||[])].reverse().slice(0, 30).map(h=>`<li>${escHtml(h.date)} — ${h.type==='penalty'?'DEMOTION':'PROMOTION'} ${escHtml(h.agent)}: ${escHtml(h.reason)} (balance ${fmt(h.balanceAfter)})</li>`).join('');
  const data = chartsData(card);
  const max = Math.max(1, ...data.standings.map(s=>Math.abs(s.balance)));
  const bars = data.standings.map(s=>`<div class="bar-row"><span>${escHtml(s.name)}</span><div class="bar ${s.balance<0?'neg':''}" style="width:${Math.round(Math.abs(s.balance)/max*100)}%"></div><b>${fmt(s.balance)}</b></div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escHtml(card.project)} — Agent Leaderboard</title><style>
body{font-family:system-ui,sans-serif;background:#0f0d0d;color:#f5efe6;margin:0;padding:24px}h1{margin:0 0 4px}
.sub{opacity:.75}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{padding:10px;border-bottom:1px solid #333;text-align:left}
.bar-row{display:flex;gap:10px;align-items:center;margin:6px 0}.bar-row span{width:140px}.bar{height:14px;background:#ff3c00;min-width:2px}.bar.neg{background:#888}
.card{background:#1a1717;border-radius:16px;padding:20px;margin:16px 0}</style></head><body>
<h1>🏆 ${escHtml(card.project)} — Agent Leaderboard</h1>
<p class="sub">${card.template ? `Template: ${escHtml(card.template.name)} · ` : ''}Director: ${escHtml(directorName(card))} · Mode: ${modeOf(card)}${card.season ? ` · ${escHtml(seasonStatus(card).message)}` : ''}</p>
<div class="card"><h2>Standings</h2><table><tr><th>#</th><th>Agent</th><th>Title</th><th>Balance</th><th>Streak</th><th>Badges</th></tr>${rows}</table></div>
<div class="card"><h2>Balance chart</h2>${bars}</div>
<div class="card"><h2>Recent promotions &amp; demotions</h2><ul>${hist || '<li>None yet.</li>'}</ul></div>
<p class="sub">Points are money. Reward = promotion + raise. Penalty = demotion + pay cut. Shame is fuel, never demotivation.</p>
</body></html>`;
}
function dashboardHtml(card) { return leaderboardHtml(card); }

function announcementPayload(card, platform, event) {
  const p = String(platform || '').toLowerCase();
  const ev = event || (card.history || [])[card.history.length - 1];
  const text = ev ? announcement(card, ev) : brief(card);
  if (p === 'slack') return { text };
  if (p === 'discord') return { content: text.slice(0, 2000) };
  if (p === 'telegram') return { text, parse_mode: 'HTML' };
  throw new Error('Platform must be slack, discord, or telegram.');
}
async function sendAnnouncement(card, platform, webhookUrl, fetchImpl) {
  if (!webhookUrl) throw new Error(`No webhook URL for ${platform}. Set APR_${String(platform).toUpperCase()}_WEBHOOK or pass --webhook.`);
  const payload = announcementPayload(card, platform, (card.history || [])[card.history.length - 1]);
  const doFetch = fetchImpl || fetch;
  const res = await doFetch(webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (res && res.ok === false) throw new Error(`${platform} webhook failed: ${res.status}`);
  return { platform, sent: true, payload };
}

function appeal(card, historyIndex, by, reason) {
  const ev = (card.history || [])[historyIndex];
  if (!ev) throw new Error(`No history entry at index ${historyIndex}. Run apr history.`);
  if (!by || !reason) throw new Error('Appeal needs who is appealing and why.');
  card.appeals = card.appeals || [];
  const a = { id: card.appeals.length + 1, historyIndex, agent: ev.agent, type: ev.type, by: String(by), reason: String(reason), status: 'open', date: new Date().toISOString().slice(0,10) };
  card.appeals.push(a); return a;
}
function resolveAppeal(card, id, outcome) {
  const a = (card.appeals || []).find(x => x.id === Number(id));
  if (!a) throw new Error(`No appeal #${id}.`);
  if (a.status !== 'open') throw new Error(`Appeal #${id} already ${a.status}.`);
  const o = String(outcome || '').toLowerCase();
  if (!['upheld','overturned'].includes(o)) throw new Error('Outcome must be upheld or overturned.');
  a.status = o;
  if (o === 'overturned') {
    const ev = card.history[a.historyIndex];
    const agent = card.agents[ev.agent];
    const list = ev.type === 'penalty' ? agent.penalties : agent.rewards;
    const i = list.findIndex(e => e.reason === ev.reason && e.date === ev.date && (e.points||1) === (ev.points||1));
    if (i >= 0) list.splice(i, 1);
    a.reversedBalance = net(agent);
  }
  return a;
}

/* ---------------- v0.6.0: automatic watcher ----------------
   The main agent no longer bookkeeps by hand. Subagent completions are
   recorded as pending work (hook or event file); the Director's ordinary
   impressed/displeased chat input is parsed automatically and points are
   allocated to the agents whose pending work it refers to. Manual
   `apr verdict` remains as an override, never the normal path. */

function ensureWatch(card) {
  card.watch = Object.assign({ pending: [], processed: [] }, card.watch || {});
  if (!Array.isArray(card.watch.pending)) card.watch.pending = [];
  if (!Array.isArray(card.watch.processed)) card.watch.processed = [];
  return card.watch;
}
function watchEventId(event) {
  if (event && (event.id || event.eventId || event.event_id)) return String(event.id || event.eventId || event.event_id);
  const basis = JSON.stringify(event || {});
  let h = 5381; for (let i = 0; i < basis.length; i++) h = ((h << 5) + h + basis.charCodeAt(i)) >>> 0;
  return 'evt-' + h.toString(36);
}
function alreadyProcessed(card, id) { return ensureWatch(card).processed.includes(id); }
function markProcessed(card, id) {
  const w = ensureWatch(card);
  if (!w.processed.includes(id)) w.processed.push(id);
  if (w.processed.length > 500) w.processed = w.processed.slice(-500);
}

const DIRECTOR_POSITIVE = /\b(impressed|amazing|brilliant|excellent|fantastic|outstanding|exceptional|flawless|masterpiece|perfect|love it|loved it|great job|great work|well done|superb|incredible)\b/i;
const DIRECTOR_NEGATIVE = /\b(displeased|disappointed|not impressed|unimpressed|average|terrible|awful|unacceptable|sloppy|poor work|bad work|weak work|hate it|furious|disaster)\b/i;
function parseDirectorInput(card, text) {
  const input = String(text || '').trim();
  if (!input) return null;
  // A question about being impressed is not a verdict.
  if (/^(are|is|was|were|do|did|would|should|can|could)\b[^.]*\?\s*$/i.test(input)) return null;
  const negative = DIRECTOR_NEGATIVE.test(input);
  const positive = DIRECTOR_POSITIVE.test(input) && !/\bnot impressed\b/i.test(input);
  if (!positive && !negative) return null;
  const verdict = negative && !/\b(but|however)\b[^.]*\b(impressed|amazing|brilliant|excellent|love)/i.test(input) ? 'displeased' : 'impressed';
  const mentioned = Object.keys(card.agents || {}).filter(name =>
    new RegExp('(^|[^A-Za-z0-9])' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^A-Za-z0-9]|$)', 'i').test(input));
  if (/\b(ceo|main agent)\b/i.test(input) && !mentioned.includes(mainAgentName(card))) mentioned.push(mainAgentName(card));
  return { verdict, agents: mentioned, reason: input, source: 'director-input' };
}

function recordSubagentEvent(card, event) {
  const ev = event || {};
  const id = watchEventId(ev);
  if (alreadyProcessed(card, id)) return { duplicate: true, id, pending: ensureWatch(card).pending.filter(x => !x.settled) };
  const agent = String(ev.agent || ev.name || ev.agentName || ev.agent_type || ev.agentType || ev.subagent_type || ev.subagentType || '').trim();
  if (!agent) throw new Error('Subagent event needs an agent name (agent, name, or agent_type).');
  if (isDirectorName(card, agent)) throw new Error(`${directorName(card)} is the Director and cannot be watched for points.`);
  ensureAgent(card, agent);
  const status = String(ev.status || ev.type || 'completed').toLowerCase();
  const entry = { id, agent, status,
    summary: String(ev.summary || ev.task || ev.result || ev.last_assistant_message || ev.message || 'subagent work').slice(0, 500),
    at: ev.at || ev.timestamp || new Date().toISOString(), settled: false };
  ensureWatch(card).pending.push(entry);
  markProcessed(card, id);
  return { duplicate: false, id, entry, pending: ensureWatch(card).pending.filter(x => !x.settled),
    message: `WATCHING: ${agent} finished (${status}) — work pending the Director's verdict. No points yet: rewards only when the Director is impressed.` };
}

function pendingWork(card) { return ensureWatch(card).pending.filter(x => !x.settled); }

function processDirectorInput(card, text, options) {
  const opts = options || {};
  const parsed = parseDirectorInput(card, text);
  if (!parsed) return { matched: false, allocations: [], announcements: [], message: 'No Director verdict detected; no points moved.' };
  const pending = pendingWork(card);
  let agents = parsed.agents;
  if (!agents.length && pending.length) agents = [...new Set(pending.map(x => x.agent))];
  if (!agents.length) agents = [mainAgentName(card)]; // solo main agent, or CEO accountable for the relay
  const settledEntries = pending.filter(x => agents.includes(x.agent));
  const context = settledEntries.length
    ? ` [watched subagent work: ${settledEntries.map(x => `${x.agent}: ${x.summary}`).join('; ')}]` : '';
  const before = (card.history || []).length;
  const result = applyVerdict(card, parsed.verdict, agents, parsed.reason + context, opts);
  for (let i = before; i < card.history.length; i++) { card.history[i].source = 'automatic-watch'; card.history[i].automatic = true; }
  if (!opts.dryRun) for (const x of settledEntries) { x.settled = true; x.settledVerdict = parsed.verdict; x.settledAt = new Date().toISOString(); }
  return { matched: true, automatic: true, verdict: parsed.verdict, agents, settled: settledEntries.map(x => x.id),
    allocations: result.allocations, announcements: result.announcements,
    message: `AUTOMATIC: Director input parsed as ${parsed.verdict}; points allocated to ${agents.join(', ')} without manual bookkeeping.` };
}

function processWatchEvent(card, event, options) {
  const ev = event || {};
  const type = String(ev.type || ev.event || '').toLowerCase();
  if (['director-input','director_input','user-message','user_message','user-prompt','prompt','message'].includes(type) || ev.text || ev.prompt) {
    const id = watchEventId(ev);
    if (alreadyProcessed(card, id)) return { duplicate: true, id, matched: false, announcements: [] };
    const r = processDirectorInput(card, ev.text || ev.prompt || ev.message || '', options);
    markProcessed(card, id);
    return { ...r, id };
  }
  return recordSubagentEvent(card, ev);
}

function watchStatus(card) {
  const pending = pendingWork(card);
  return { pending, pendingCount: pending.length, processedCount: ensureWatch(card).processed.length,
    message: pending.length
      ? `Watching ${pending.length} unsettled subagent result(s): ${pending.map(x => `${x.agent} (${x.status})`).join(', ')}. Director impressed/displeased input will allocate points automatically.`
      : 'Watcher idle: no unsettled subagent work. Subagent completions will be recorded pending the Director verdict.' };
}

module.exports = {
  JSON_FILE, MD_FILE, VERSION, MODES, RULES, SOLO_RULES, RANKS, CEO_TITLES, SOLO_TITLES,
  emptyScorecard, load, save, ensureAgent, setCeo, setDirector, directorName,
  normalizeMode, detectMode, modeOf, setMode, mainAgentName, rulesFor,
  addPenalty, addReward, net, balance, rankFor,
  standings, standingsText, bottomLine, comeback, comebackText, announcement, suggestAllocation, applyVerdict, prCommentBody,
  toMarkdown, brief, history,
  TEMPLATES, listTemplates, getTemplate, applyTemplate, autoVerdict,
  streaks, BADGES, badgesFor, seasonStatus, startSeason, endSeason,
  chartsData, leaderboardHtml, dashboardHtml, announcementPayload, sendAnnouncement,
  appeal, resolveAppeal,
  parseDirectorInput, recordSubagentEvent, processDirectorInput, processWatchEvent, pendingWork, watchStatus,
};

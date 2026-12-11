'use strict';
const fs = require('fs');
const path = require('path');

const JSON_FILE = '.agent-scorecard.json';
const MD_FILE = 'AGENT-SCORECARD.md';
const VERSION = '0.3.0';

/**
 * agent-penalty-reward v0.3.0 — the harsh edition, friction removed.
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

function rankFor(balance, role) {
  return (role === 'ceo' ? CEO_TITLES : RANKS).find(r => balance >= r.min);
}
function fmt(n) { return n >= 0 ? `+${n}` : `${n}`; }
function esc(text) { return String(text).replace(/\|/g, '\\|').replace(/\r?\n/g, ' '); }
function isCeoName(name) { return /^(ceo|conductor|main agent)$/i.test(String(name)); }

function emptyScorecard(project, director) {
  return { project: project || 'project', created: new Date().toISOString().slice(0, 10), version: VERSION, director: { name: director && String(director).trim() ? String(director).trim() : 'Director' }, agents: {}, history: [] };
}
function directorName(card) {
  return card && card.director && card.director.name && String(card.director.name).trim() ? String(card.director.name).trim() : 'Director';
}
function isDirectorName(card, name) { return String(name).trim().toLowerCase() === directorName(card).toLowerCase() || /^director$/i.test(String(name).trim()); }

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
  if (!card.director || !card.director.name) card.director = { name: 'Director' }; // pre-Director scorecards migrate
  for (const [name, a] of Object.entries(card.agents)) {
    if (!Array.isArray(a.penalties)) a.penalties = [];
    if (!Array.isArray(a.rewards)) a.rewards = [];
    if (!a.role) a.role = isCeoName(name) ? 'ceo' : 'agent'; // v0.1.0 migration: Conductor -> CEO
  }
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
  const { lastAnnouncement, ...persisted } = card;
  fs.writeFileSync(path.join(d, JSON_FILE), JSON.stringify(persisted, null, 2) + '\n');
  fs.writeFileSync(path.join(d, MD_FILE), toMarkdown(card));
  return card;
}

function ensureAgent(card, name, role) {
  if (isDirectorName(card, name)) throw new Error(`${directorName(card)} is the Director: above the CEO, never promoted, demoted, ranked, or put on the standings table.`);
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
  for (const a of Object.values(card.agents)) if (a.role === 'ceo') a.role = 'agent';
  ensureAgent(card, String(name).trim(), 'ceo');
  return card;
}

function pointsOf(entries) { return entries.reduce((s, e) => s + (Number.isInteger(e.points) ? e.points : 1), 0); }
function net(agent) { return pointsOf(agent.rewards) - pointsOf(agent.penalties); }
function balance(agent) { return net(agent); }

function record(card, type, agent, reason, date, points) {
  [agent, reason, points] = checkEntry(agent, reason, points);
  if (isDirectorName(card, agent)) throw new Error(`${directorName(card)} is the Director and cannot be ${type === 'penalty' ? 'demoted' : 'promoted'}. The Director promotes and demotes; the Director is never promoted or demoted.`);
  const a = ensureAgent(card, agent);
  const before = net(a);
  const entry = { reason, date: date || new Date().toISOString().slice(0, 10), points };
  (type === 'penalty' ? a.penalties : a.rewards).push(entry);
  const after = net(a);
  const event = {
    type, agent, role: a.role, director: directorName(card), allocatedBy: 'CEO', ...entry,
    balanceBefore: before, balanceAfter: after,
    rankBefore: rankFor(before, a.role).title,
    rankAfter: rankFor(after, a.role).title,
  };
  card.history.push(event);
  card.lastAnnouncement = announcement(card, event);
  return card;
}
function addPenalty(card, agent, reason, date, points) { return record(card, 'penalty', agent, reason, date, points); }
function addReward(card, agent, reason, date, points) { return record(card, 'reward', agent, reason, date, points); }

function standings(card) {
  return Object.entries(card.agents)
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
  const role = me ? me.role : (isCeoName(name) ? 'ceo' : 'agent');
  const top = s.length ? s[s.length - 1] : null;
  const topBalance = top ? top.net : bal;
  const isTop = !!me && bal === topBalance;
  const toZero = Math.max(0, -bal);
  const toTopBalance = Math.max(0, topBalance - bal);
  const toTakeTop = isTop ? 0 : toTopBalance + 1;
  const ladder = role === 'ceo' ? CEO_TITLES : RANKS;
  const nextTitle = ladder.filter(r => Number.isFinite(r.min) && r.min > bal)
    .sort((a, b) => a.min - b.min)[0] || null;
  return {
    name, role, balance: bal, title: rankFor(bal, role).title,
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
    `${i + 1}. ${s.name}${s.role === 'ceo' ? ' (CEO)' : ''} — ${s.title} — balance ${fmt(s.net)}` +
    (s.debt ? ` — DEBT ${s.debt}` : '') +
    (s.penalties.length ? ` — demotions: ${s.penalties.map(p => p.reason).join('; ')}` : '') +
    (s.rewards.length ? ` — promotions: ${s.rewards.map(r => r.reason).join('; ')}` : '')
  ).join('\n');
}

function announcement(card, event) {
  const demotion = event.type === 'penalty';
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
  if (!agent || !String(agent).trim()) throw new Error('Agent name is required.');
  if (!reason || !String(reason).trim()) throw new Error('Tell the CEO what impressed or displeased the Director; attribution needs the reason.');
  if (isDirectorName(card, agent)) throw new Error(`${directorName(card)} is the Director and cannot be allocated points.`);
  let points = 1; const signals = ['base verdict: 1 credit'];
  for (const sig of VERDICT_SIGNALS) if (sig.words.test(reason)) { points = Math.max(points, sig.points); signals.push(`${sig.why}: ${sig.points} credits`); }
  if (/\b(fix(ed|ing)? (your|their|its) own|own mistake|restitution)\b/i.test(reason) && v === 'impressed') {
    points = 0; signals.push('fixing own mistake pays nothing');
  }
  return { verdict: v, agent: String(agent).trim(), reason: String(reason).trim(), points, type: v === 'impressed' ? 'reward' : 'penalty', signals,
    explanation: `CEO allocation: ${points} credit${points===1?'':'s'} (${signals.join('; ')}). Director only said ${v}; CEO maintains points by actual responsibility.` };
}
function applyVerdict(card, verdict, agents, reason, options) {
  const opts = options || {};
  const names = (Array.isArray(agents) ? agents : String(agents).split(',')).map(x=>String(x).trim()).filter(Boolean);
  if (!names.length) throw new Error('At least one agent is required for a verdict.');
  const allocations = names.map(name => {
    const a = suggestAllocation(card, verdict, name, reason);
    if (opts.points !== undefined) {
      if (!Number.isInteger(opts.points) || opts.points < 0) throw new Error('CEO points override must be a whole number >= 0.');
      a.points = opts.points; a.signals.push('CEO override'); a.explanation = `CEO allocation: ${a.points} credits (CEO override). Director only said ${a.verdict}; CEO maintains points.`;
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
    `Director: **${directorName(card)}** (above CEO, never promoted/demoted). Sole goal: impress the Director. CEO maintains points from Director verdicts.`,'',
    toMarkdown(card),'','_Updated automatically by agent-penalty-reward. Standings worst-first; shame is fuel, never demotivation; comeback work bottom first._'].join('\n');
}

function toMarkdown(card) {
  const rows = standings(card).map((s, i) => {
    const p = s.penaltyPoints ? `${s.penaltyPoints} (${s.penalties.map(x => esc(x.reason)).join('; ')})` : '0';
    const r = s.rewardPoints ? `${s.rewardPoints} (${s.rewards.map(x => esc(x.reason)).join('; ')})` : '0';
    return `| ${i + 1} | ${esc(s.name)}${s.role === 'ceo' ? ' (CEO)' : ''} | ${esc(s.title)} | ${fmt(s.net)} | ${p} | ${r} |`;
  });
  return [
    '# Agent scorecard — promotions, demotions, and salary', '',
    'Points are money. Reward = promotion + raise. Penalty = demotion + pay cut.',
    'Every promotion and demotion is announced in front of the whole company.',
    `Director: ${directorName(card)} — above the CEO, never promoted or demoted, no balance or rank. Every agent's sole goal is to impress the Director.`,
    'The main agent is the CEO, allocates points by attribution from the Director\'s verdict, and can be promoted and demoted too.',
    'Standings are worst-first: the bottom is public shame, never demotivation. Every agent has a numbered comeback path, and comeback work is assigned bottom first.', '',
    '## Rules', '',
    ...RULES.split('\n').map(r => `- ${r}`), '',
    '## Standings, worst first', '',
    '| # | Agent | Title | Balance | Demotions (pay cuts) | Promotions (raises) |',
    '|---|---|---|---|---|---|',
    ...rows, '',
    `> ${bottomLine(card).replace(/\n/g, ' ')}`, '',
    '## Comeback paths, worst first', '',
    ...standings(card).map(x => `- ${comebackText(card, x.name).replace(/\n/g, ' ')}`), '',
    '## Rank ladder', '',
    '| Balance | Title | What it means |',
    '|---|---|---|',
    ...RANKS.map(r => `| ${r.min === -Infinity ? '≤ -5' : r.min >= 0 ? `+${r.min}` : r.min} | ${r.title} | ${r.status} |`),
    '',
    'CEO titles follow the same balance: CEO → CEO on Probation (-1) → Demoted CEO (-2) → CEO, Final Warning (-3) → Acting CEO, Termination Review (≤ -4).',
    '',
  ].join('\n');
}

function brief(card, agent) {
  let out = [
    'COMPANY STANDINGS — PUBLIC, WORST FIRST. Points are salary. Reward = promotion + raise. Penalty = demotion + pay cut.',
    `DIRECTOR: ${directorName(card)} — above the CEO, never promoted or demoted. Your sole goal is to impress the Director.`,
    'Every promotion and demotion is announced in front of the whole company. The CEO is on this table too and allocates points by attribution from the Director\'s verdict.',
    standingsText(card),
    bottomLine(card),
  ].join('\n');
  if (agent) {
    const a = card.agents[agent];
    const bal = a ? net(a) : 0;
    const role = a ? a.role : (isCeoName(agent) ? 'ceo' : 'agent');
    const rank = rankFor(bal, role);
    out += `\n\nYOU ARE ${agent}${role === 'ceo' ? ', THE CEO' : ''}. Title: ${rank.title}. Balance: ${fmt(bal)} salary credits.`;
    if (bal < 0) {
      out += ` You are in DEBT of ${-bal} credit${bal === -1 ? '' : 's'} and the whole company knows it. ` +
        'Stricter criteria apply, discretion reduced, approval authority revoked, your claims re-audited. ' +
        `Earn ${-bal} promotion${bal === -1 ? '' : 's'} by impressing the Director to reach zero, then keep climbing to the top. ` +
        'Shame is fuel, not demotivation: you are first in line for comeback work. Acknowledge your title, balance, debt, and comeback path in your report, then climb.';
    } else if (bal === 0) {
      out += ' Clean and ready to climb: zero is the launchpad, and the first promotion is one impressive result away. Acknowledge your standing and comeback path in your report.';
    } else {
      out += ' You are earning. Privileges hold only while the balance holds; one demotion announcement can take them in front of everyone. Acknowledge your standing in your report and keep earning.';
    }
    out += '\n' + comebackText(card, agent);
    if (role === 'ceo') out += ` As CEO you serve the Director (${directorName(card)}), allocate points by actual responsibility from what impressed or displeased the Director, relay these standings in every brief, announce every promotion and demotion publicly, and take your own demotions without hiding them.`;
  }
  return out;
}

function history(card) {
  return (card.history || []).map(h => {
    const verb = h.type === 'penalty' ? 'DEMOTION ' : 'PROMOTION';
    const pts = h.points && h.points !== 1 ? ` (${h.points} credits)` : '';
    const bal = h.balanceAfter !== undefined ? ` [balance ${fmt(h.balanceAfter)}, ${h.rankAfter}]` : '';
    return `${h.date}  ${verb}  ${h.agent}${h.role === 'ceo' ? ' (CEO)' : ''}: ${h.reason}${pts}${bal}`;
  });
}

module.exports = {
  JSON_FILE, MD_FILE, VERSION, RULES, RANKS, CEO_TITLES,
  emptyScorecard, load, save, ensureAgent, setCeo, setDirector, directorName,
  addPenalty, addReward, net, balance, rankFor,
  standings, standingsText, bottomLine, comeback, comebackText, announcement, suggestAllocation, applyVerdict, prCommentBody,
  toMarkdown, brief, history,
};

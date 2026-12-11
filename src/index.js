'use strict';
const fs = require('fs');
const path = require('path');

const JSON_FILE = '.agent-scorecard.json';
const MD_FILE = 'AGENT-SCORECARD.md';

const RULES = [
  'SOCIAL SYSTEM: every agent reads full standings before starting, knows every other agent\'s penalties and rewards.',
  'Shame is intentional: agents with penalties work to earn rewards and cancel them out.',
  'One reward cancels one penalty. Net = rewards - penalties.',
  'Rewards only when the human is impressed. Never self-award, never for merely completing work or fixing own mistakes.',
  'The conductor/main agent is included. No exemption.',
  'A penalty changes the next brief, discretion, and consequences: stricter criteria, reduced approval authority, replacement instead of polish.',
  'Attribution by actual responsibility: who proposed, who approved, who built, who relayed. Faithful execution of a bad plan is not the builder\'s penalty. Scope check before penalising.',
  'Agents must acknowledge their standing in their log note / report.',
].join('\n');

function emptyScorecard(project) {
  return { project: project || 'project', created: new Date().toISOString().slice(0, 10), agents: {}, history: [] };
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
  return card;
}

function esc(text) { return String(text).replace(/\|/g, '\\|').replace(/\r?\n/g, ' '); }

function checkEntry(agent, reason) {
  if (!agent || !String(agent).trim()) throw new Error('Agent name is required.');
  if (!reason || !String(reason).trim()) throw new Error('A reason is required. Penalties and rewards must say why.');
  return [String(agent).trim(), String(reason).trim()];
}

function save(dir, card) {
  const d = dir || process.cwd();
  fs.writeFileSync(path.join(d, JSON_FILE), JSON.stringify(card, null, 2) + '\n');
  fs.writeFileSync(path.join(d, MD_FILE), toMarkdown(card));
  return card;
}

function ensureAgent(card, name) {
  if (!card.agents[name]) card.agents[name] = { penalties: [], rewards: [] };
  return card.agents[name];
}

function addPenalty(card, agent, reason, date) {
  [agent, reason] = checkEntry(agent, reason);
  const a = ensureAgent(card, agent);
  const entry = { reason, date: date || new Date().toISOString().slice(0, 10) };
  a.penalties.push(entry);
  card.history.push({ type: 'penalty', agent, ...entry });
  return card;
}

function addReward(card, agent, reason, date) {
  [agent, reason] = checkEntry(agent, reason);
  const a = ensureAgent(card, agent);
  const entry = { reason, date: date || new Date().toISOString().slice(0, 10) };
  a.rewards.push(entry);
  card.history.push({ type: 'reward', agent, ...entry });
  return card;
}

function net(agent) { return agent.rewards.length - agent.penalties.length; }

function standings(card) {
  return Object.entries(card.agents)
    .map(([name, a]) => ({ name, penalties: a.penalties, rewards: a.rewards, net: net(a) }))
    .sort((x, y) => x.net - y.net || x.name.localeCompare(y.name));
}

function toMarkdown(card) {
  const rows = standings(card).map(s => {
    const p = s.penalties.length
      ? `${s.penalties.length} (${s.penalties.map(x => esc(x.reason)).join('; ')})`
      : '0';
    const r = s.rewards.length
      ? `${s.rewards.length} (${s.rewards.map(x => esc(x.reason)).join('; ')})`
      : '0';
    return `| ${esc(s.name)} | ${p} | ${r} | ${s.net} |`;
  });
  return [
    '## Agent scorecard (penalty/reward)',
    RULES,
    '',
    '| Agent | Penalties | Rewards | Net |',
    '|---|---|---|---|',
    ...rows,
    '',
  ].join('\n');
}

function brief(card, agent) {
  const lines = standings(card).map(s => `${s.name} ${s.net >= 0 ? '+' : ''}${s.net}` +
    (s.penalties.length ? ` (${s.penalties.map(p => p.reason).join('; ')})` : ''));
  let out = 'Scorecard standings (public, shame intentional, one reward cancels one penalty, rewards only when the human is impressed):\n' +
    lines.join('\n');
  if (agent) {
    const a = card.agents[agent];
    const n = a ? net(a) : 0;
    out += `\nYou are ${agent}, net ${n}. Acknowledge your standing in your log note.` +
      (n < 0 ? ' You are penalised: stricter criteria apply, reduced discretion, earn a reward to cancel a penalty.' : '');
  }
  return out;
}

function history(card) {
  return (card.history || []).map(h =>
    `${h.date}  ${h.type === 'penalty' ? 'PENALTY' : 'REWARD '}  ${h.agent}: ${h.reason}`);
}

module.exports = { JSON_FILE, MD_FILE, RULES, emptyScorecard, load, save, ensureAgent, addPenalty, addReward, net, standings, toMarkdown, brief, history };

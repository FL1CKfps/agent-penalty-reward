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

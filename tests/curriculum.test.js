'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'curriculum.js'), 'utf8');
const appSource = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const htmlSource = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox, { filename: 'curriculum.js' });
const curriculum = sandbox.window.MathCurriculum;

test('all topics generate complete questions in every difficulty', () => {
  for (const topic of curriculum.TOPICS) {
    for (const difficulty of Object.keys(curriculum.DIFF_LABELS)) {
      for (let i = 0; i < 25; i += 1) {
        const question = curriculum.generateQuestion(topic.id, difficulty);
        assert.equal(question.topicId, topic.id);
        assert.equal(question.difficulty, difficulty);
        assert.ok(question.prompt.trim(), `${topic.id}/${difficulty} prompt is empty`);
        assert.notEqual(question.answer, undefined, `${topic.id}/${difficulty} answer is missing`);
        assert.ok(question.explain, `${topic.id}/${difficulty} explanation is missing`);
        assert.ok(question.hintHtml, `${topic.id}/${difficulty} hint is missing`);
        assert.ok(['input', 'choice', 'compare', 'truefalse', 'order', 'clock-set', 'money-pay'].includes(question.type));

        if (question.type === 'input') {
          assert.ok(String(question.answer).trim(), `${topic.id}/${difficulty} input answer is empty`);
        } else if (question.type === 'clock-set') {
          assert.match(String(question.answer), /^(1[0-2]|[1-9]):(00|05|[1-5][05])$/);
          assert.ok(question.stepMinutes > 0);
        } else if (question.type === 'money-pay') {
          assert.ok(Number(question.answer) > 0 && question.targetAmount === Number(question.answer));
          assert.ok(Array.isArray(question.billChoices) && question.billChoices.length >= 3);
        } else if (question.type === 'order') {
          const expected = String(question.answer).split(',');
          assert.equal(new Set(question.choices).size, question.choices.length);
          assert.deepEqual([...expected].sort(), [...question.choices].sort());
        } else {
          assert.ok(question.choices.includes(question.answer), `${topic.id}/${difficulty} correct choice is absent`);
        }
      }
    }
  }
});

test('tower difficulty climbs every two floors and never exceeds expert', () => {
  assert.deepEqual(
    Array.from({ length: 10 }, (_, i) => curriculum.getTowerDifficulty('easy', i + 1)),
    ['easy', 'easy', 'medium', 'medium', 'hard', 'hard', 'expert', 'expert', 'expert', 'expert']
  );
  assert.equal(curriculum.getTowerDifficulty('medium', 10), 'expert');
  assert.equal(curriculum.getTowerDifficulty('expert', 1), 'expert');
});

test('the page exposes expert difficulty and tower mode with all referenced controls', () => {
  assert.match(htmlSource, /data-diff="expert"/);
  assert.match(htmlSource, /id="startTowerCard"/);
  assert.match(htmlSource, /Leo Tháp Trí Tuệ/);
  assert.equal((htmlSource.match(/class="mode-card/g) || []).length, 4);
  assert.match(appSource, /TOWER_FLOORS = 10/);
  assert.match(appSource, /unlockBadge\('tower-conqueror'\)/);

  const referencedIds = [...appSource.matchAll(/\$\('([^']+)'\)/g)].map((match) => match[1]);
  for (const id of referencedIds) {
    assert.match(htmlSource, new RegExp(`id="${id}"`), `app.js references missing DOM id: ${id}`);
  }
});

test('ordering questions are generated as a complete, unique set', () => {
  let orderingQuestion;
  for (let i = 0; i < 200 && !orderingQuestion; i += 1) {
    const question = curriculum.generateQuestion('numbers-1000', 'hard');
    if (question.type === 'order') orderingQuestion = question;
  }
  assert.ok(orderingQuestion, 'hard number practice should include order-by-value interactions');
  assert.equal(new Set(orderingQuestion.choices).size, orderingQuestion.choices.length);
  assert.deepEqual(
    [...orderingQuestion.answer.split(',')].sort(),
    [...orderingQuestion.choices].sort()
  );
  assert.match(appSource, /session\.orderSelection\.join\(','\)/);
});

test('treasure mode generates 3 interactive challenges and shop/new controls exist', () => {
  for (const difficulty of Object.keys(curriculum.DIFF_LABELS)) {
    const deck = curriculum.generateTreasureQuestions(difficulty);
    assert.equal(deck.length, 3);
    deck.forEach((q) => {
      assert.ok(q.prompt && q.answer && q.explain && q.hintHtml);
    });
  }
  for (const id of ['shopBtn', 'shopModal', 'startTreasureBtn', 'clockSetArea', 'moneyPayArea']) {
    assert.match(htmlSource, new RegExp(`id="${id}"`));
  }
  assert.match(appSource, /unlockBadge\('battle-champion'\)/);
  assert.match(appSource, /unlockBadge\('shop-collector'\)/);
});

'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function load(file) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), sandbox, { filename: file });
  return sandbox.window;
}

const curriculum = load('curriculum.js').MathCurriculum;
const L = load('learning.js').LearningEngine;
const plain = (value) => JSON.parse(JSON.stringify(value));
const NOW = Date.UTC(2026, 0, 10, 8, 0, 0);

test('mistake classifier recognises carry, off-by-one, digit swap and logic errors', () => {
  assert.equal(L.classifyMistake({ type: 'input', answer: '45' }, '35'), 'carry-borrow');
  assert.equal(L.classifyMistake({ type: 'input', answer: '45' }, '46'), 'off-by-one');
  assert.equal(L.classifyMistake({ type: 'input', answer: '45' }, '54'), 'digit-swap');
  assert.equal(L.classifyMistake({ type: 'input', answer: '45' }, '17'), 'other');
  assert.equal(L.classifyMistake({ type: 'choice', answer: '12.000đ' }, '13.000đ'), 'other');
  assert.equal(L.classifyMistake({ type: 'compare', answer: '>' }, '<'), 'compare-logic');
  assert.equal(L.classifyMistake({ type: 'truefalse', answer: 'Đúng' }, 'Sai'), 'compare-logic');
  assert.equal(L.classifyMistake({ type: 'order', answer: '1,2,3' }, '3,2,1'), 'order-logic');
  assert.equal(L.classifyMistake({ type: 'clock-set', answer: '3:30' }, '4:30'), 'time-logic');
  assert.equal(L.classifyMistake({ type: 'money-pay', answer: '17000' }, '15000'), 'money-logic');
});

test('adaptive difficulty goes up after 3 correct, down after 2 wrong, and stays within one step of base', () => {
  assert.deepEqual(plain(L.adaptDifficulty('easy', 'easy', [true, true, true])), { difficulty: 'medium', change: 'up' });
  assert.deepEqual(plain(L.adaptDifficulty('easy', 'medium', [true, true, true])), { difficulty: 'medium', change: null });
  assert.deepEqual(plain(L.adaptDifficulty('medium', 'medium', [false, false])), { difficulty: 'easy', change: 'down' });
  assert.deepEqual(plain(L.adaptDifficulty('easy', 'easy', [false, false])), { difficulty: 'easy', change: null });
  assert.deepEqual(plain(L.adaptDifficulty('hard', 'hard', [true, false, true])), { difficulty: 'hard', change: null });
  assert.equal(L.challengeDifficulty('expert'), 'expert');
  assert.equal(L.challengeDifficulty('easy'), 'medium');
});

test('spaced repetition follows the 1-3-7 day ladder and graduates the item', () => {
  let item = { box: 0, due: NOW };
  const days = [];
  for (let step = 0; step < 3; step += 1) {
    item = L.nextReview(item, true, NOW);
    days.push((item.due - NOW) / L.DAY_MS);
  }
  assert.deepEqual(days, [1, 3, 7]);
  assert.equal(L.nextReview(item, true, NOW), null);
  assert.deepEqual(plain(L.nextReview({ box: 2, due: NOW }, false, NOW)), { box: 0, due: NOW });
});

test('review deck only contains due items, oldest first, and legacy items count as due', () => {
  const queue = [
    { id: 'a', box: 1, due: NOW + L.DAY_MS },
    { id: 'b', box: 0, due: NOW - 2000 },
    { id: 'legacy' },
    { id: 'c', box: 0, due: NOW - 5000 }
  ];
  assert.equal(L.countDue(queue, NOW), 3);
  assert.deepEqual(L.pickReviewDeck(queue, NOW, 10).map((i) => i.id), ['legacy', 'c', 'b']);
  assert.equal(L.pickReviewDeck(queue, NOW, 2).length, 2);
});

test('daily log accumulates, prunes old days and reports the last N days', () => {
  let log = {};
  log = L.recordDaily(log, '2026-01-10', true);
  log = L.recordDaily(log, '2026-01-10', false);
  assert.deepEqual(plain(log['2026-01-10']), { answered: 2, correct: 1 });
  for (let day = 1; day <= 25; day += 1) {
    log = L.recordDaily(log, `2025-12-${String(day).padStart(2, '0')}`, true);
  }
  assert.ok(Object.keys(log).length <= 21);
  const week = L.lastNDays(log, 7, new Date(2026, 0, 10));
  assert.equal(week.length, 7);
  assert.equal(week[6].date, '2026-01-10');
  assert.equal(week[6].answered, 2);
  assert.equal(week[0].date, '2026-01-04');
});

test('confidence report needs a minimum sample and combines three signals', () => {
  assert.equal(L.confidenceReport({ answered: 3 }).ready, false);
  const report = L.confidenceReport({ answered: 20, stretch: 10, afterWrong: 4, afterWrongCorrect: 3, hintUsed: 5 });
  assert.equal(report.ready, true);
  assert.equal(report.courage, 50);
  assert.equal(report.resilience, 75);
  assert.equal(report.independence, 75);
  assert.equal(report.overall, 67);
  const noMistakes = L.confidenceReport({ answered: 10, stretch: 0, afterWrong: 0, afterWrongCorrect: 0, hintUsed: 0 });
  assert.equal(noMistakes.resilience, null);
  assert.equal(L.confidenceLabel(null), 'Chưa đủ dữ liệu');
});

test('weak topic ranking ignores low-sample topics and sorts by accuracy', () => {
  const topics = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  const stats = {
    a: { attempts: 10, correct: 9 },
    b: { attempts: 10, correct: 4 },
    c: { attempts: 2, correct: 0 },
    d: { attempts: 5, correct: 3 }
  };
  assert.deepEqual(L.rankWeakTopics(stats, topics).map((r) => r.topic.id), ['b', 'd']);
});

test('micro plan has 5 steps: warm-up, 2 weak, review/weak, and one stretch challenge', () => {
  const topicIds = curriculum.TOPICS.map((t) => t.id);
  for (let i = 0; i < 30; i += 1) {
    const plan = L.buildMicroPlan({ topicIds, weakTopicIds: [topicIds[1]], baseDifficulty: 'medium', hasReview: i % 2 === 0 });
    assert.equal(plan.length, 5);
    assert.deepEqual(plain(plan.map((s) => s.kind).slice(0, 3)), ['warmup', 'weak', 'weak']);
    assert.equal(plan[0].difficulty, 'easy');
    assert.equal(plan[1].topicId, topicIds[1]);
    assert.equal(plan[4].kind, 'challenge');
    assert.equal(plan[4].difficulty, 'hard');
    assert.equal(plan[3].kind, i % 2 === 0 ? 'review' : 'weak');
    plan.forEach((step) => assert.ok(topicIds.includes(step.topicId)));
  }
});

test('parent tips return at most 3 actionable suggestions', () => {
  const tips = L.parentWeeklyTips({
    weakNames: ['Phép nhân và chia'],
    dueCount: 4,
    activeDays: 1,
    topMistake: 'carry-borrow',
    confidence: { ready: true, resilience: 30 }
  });
  assert.equal(tips.length, 3);
  assert.match(tips[1], /4 câu/);
  assert.match(tips[2], /nhớ \/ mượn/);
});

test('Vietnamese-context word problems appear and always have a verifiable answer', () => {
  for (const difficulty of Object.keys(curriculum.DIFF_LABELS)) {
    const prompts = new Set();
    for (let i = 0; i < 120; i += 1) {
      const q = curriculum.generateQuestion('word-problems', difficulty);
      prompts.add(q.prompt);
      assert.ok(q.explain);
      if (q.type === 'input') {
        assert.match(String(q.answer), /^\d+$/);
        assert.ok(Number(q.answer) > 0, `${difficulty}: non-positive answer for "${q.prompt}"`);
      }
    }
    assert.ok(prompts.size >= 40, `${difficulty}: word problems repeat too often (${prompts.size} unique)`);
  }
  const vn = new Set();
  for (let i = 0; i < 300; i += 1) {
    const q = curriculum.generateQuestion('word-problems', 'hard');
    if (/ngh\u00ecn \u0111\u1ed3ng|trang truy\u1ec7n/.test(q.prompt)) vn.add(q.prompt);
  }
  assert.ok(vn.size > 0, 'expected Vietnamese context questions in hard word problems');
});

test('avoidPrompts prevents immediate repeats within a session', () => {
  const seen = new Set();
  let repeats = 0;
  for (let i = 0; i < 40; i += 1) {
    const q = curriculum.generateQuestion('add-sub-100', 'easy', { avoidPrompts: seen });
    if (seen.has(q.prompt)) repeats += 1;
    seen.add(q.prompt);
  }
  assert.equal(repeats, 0);
});

test('new effort badges exist and every badge id used by app.js is defined', () => {
  const ids = curriculum.BADGES.map((b) => b.id);
  for (const id of ['micro-hero', 'steady-3', 'bounce-back', 'brave-heart']) {
    assert.ok(ids.includes(id), `missing badge ${id}`);
  }
  assert.equal(new Set(ids).size, ids.length);
  const appSource = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  for (const match of appSource.matchAll(/unlockBadge\('([^']+)'\)/g)) {
    assert.ok(ids.includes(match[1]), `app.js unlocks undefined badge ${match[1]}`);
  }
});

test('page loads learning.js before app.js and exposes the new controls', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.indexOf('learning.js') > -1 && html.indexOf('learning.js') < html.indexOf('app.js'));
  for (const id of ['startMicroCard', 'gentleToggleBtn', 'parentModal', 'parentReport', 'feedbackTip', 'speakBtn', 'shopBtn', 'startTreasureBtn']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
});

test('migrateProgressState preserves all v1 saved child progress when upgrading', () => {
  const base = {
    playerName: 'Bé Minh',
    heroAvatar: '🦁',
    xp: 0,
    level: 1,
    totalStars: 0,
    dailyStreak: 1,
    selectedDifficulty: 'easy',
    topicStats: { 'add-sub-100': { attempts: 0, correct: 0 }, 'numbers-1000': { attempts: 0, correct: 0 } },
    unlockedBadges: [],
    mistakesQueue: [],
    mistakeTypes: {},
    dailyLog: {},
    confidence: { answered: 0, stretch: 0, afterWrong: 0, afterWrongCorrect: 0, hintUsed: 0 },
    gentleMode: true,
    microDone: 0,
    stretchCorrect: 0,
    expertCorrectCount: 0,
    unlockedHeroes: ['🦁', '🦉', '🐰', '🐲'],
    unlockedThemes: ['sunny'],
    activeTheme: 'sunny',
    dailyChallengeDate: '',
    dailyChallengeDone: false
  };
  const v1Saved = {
    playerName: 'Bé Bông',
    heroAvatar: '🐰',
    xp: 245,
    level: 3,
    totalStars: 138,
    dailyStreak: 6,
    selectedDifficulty: 'medium',
    speedBestScore: 92,
    battleStage: 5,
    topicStats: { 'add-sub-100': { attempts: 18, correct: 16 } },
    unlockedBadges: ['first-step', 'daily-hero'],
    mistakesQueue: [{ id: 'old-1', type: 'input', prompt: '12 + 9 = ?', answer: '21', box: 1, due: NOW }],
    dailyLog: { '2026-12-16': { answered: 12, correct: 11 } },
    confidence: { answered: 18, stretch: 3, afterWrong: 2, afterWrongCorrect: 2, hintUsed: 1 }
  };

  const upgraded = L.migrateProgressState(v1Saved, base, ['easy', 'medium', 'hard', 'expert']);
  assert.equal(upgraded.playerName, 'Bé Bông');
  assert.equal(upgraded.heroAvatar, '🐰');
  assert.equal(upgraded.xp, 245);
  assert.equal(upgraded.level, 3);
  assert.equal(upgraded.totalStars, 138);
  assert.equal(upgraded.dailyStreak, 6);
  assert.equal(upgraded.speedBestScore, 92);
  assert.equal(upgraded.battleStage, 5);
  assert.deepEqual(plain(upgraded.topicStats['add-sub-100']), { attempts: 18, correct: 16 });
  assert.deepEqual(plain(upgraded.topicStats['numbers-1000']), { attempts: 0, correct: 0 });
  assert.deepEqual(plain(upgraded.unlockedBadges), ['first-step', 'daily-hero']);
  assert.equal(upgraded.mistakesQueue.length, 1);
  assert.deepEqual(plain(upgraded.unlockedHeroes), ['🦁', '🦉', '🐰', '🐲']);
  assert.deepEqual(plain(upgraded.unlockedThemes), ['sunny']);
  assert.equal(upgraded.activeTheme, 'sunny');
});

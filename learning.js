/**
 * learning.js — Bộ máy học tập cá nhân hoá (thuần logic, không đụng DOM):
 * phân loại kiểu sai, tự điều chỉnh độ khó, nhắc lại ngắt quãng (Leitner),
 * chỉ số tự tin toán học, kế hoạch Buổi Học Nhỏ và gợi ý cho phụ huynh.
 */
(function (global) {
  'use strict';

  const DAY_MS = 86400000;
  const REVIEW_INTERVAL_DAYS = [1, 3, 7];
  const DIFFICULTY_ORDER = ['easy', 'medium', 'hard', 'expert'];
  const MIN_CONFIDENCE_SAMPLE = 5;
  const WEAK_ACCURACY_LIMIT = 70;

  const MISTAKE_TYPES = {
    'carry-borrow': {
      name: 'Nhầm khi nhớ / mượn',
      tip: 'Bé lệch đúng 1 chục hoặc 1 trăm: hãy kiểm tra lại bước "nhớ 1" hoặc "mượn 1" nhé.'
    },
    'off-by-one': {
      name: 'Lệch 1 đơn vị',
      tip: 'Bé chỉ lệch 1 đơn vị thôi, rất gần rồi! Thử đếm lại hoặc cộng trừ chậm hơn một nhịp.'
    },
    'digit-swap': {
      name: 'Đảo chữ số',
      tip: 'Các chữ số đúng nhưng đứng sai chỗ. Bé đọc lại từng hàng: trăm, chục, đơn vị nhé.'
    },
    'compare-logic': {
      name: 'Nhầm khi so sánh / kiểm tra',
      tip: 'Bé hãy tính từng vế ra kết quả rồi mới so sánh hoặc kết luận Đúng/Sai.'
    },
    'order-logic': {
      name: 'Nhầm thứ tự sắp xếp',
      tip: 'Hãy so sánh chữ số hàng cao nhất trước (hàng trăm), rồi mới tới hàng chục.'
    },
    'time-logic': {
      name: 'Nhầm giờ / phút trên đồng hồ',
      tip: 'Kiểm tra lại: kim ngắn chỉ giờ, kim dài chỉ phút (mỗi số trên đồng hồ tương ứng 5 phút).'
    },
    'money-logic': {
      name: 'Nhầm khi cộng mệnh giá tiền',
      tip: 'Hãy cộng các tờ tiền lớn trước (10.000đ, 5.000đ), rồi cộng thêm các tờ nhỏ cho vừa đủ nhé.'
    },
    other: {
      name: 'Cần xem lại cách làm',
      tip: 'Mình đọc kỹ đề và dùng bảng nháp hoặc gợi ý từng bước để làm lại nhé.'
    }
  };

  function digitsOnly(value) {
    const digits = String(value == null ? '' : value).replace(/\D/g, '');
    return digits;
  }

  function classifyMistake(question, userAnswer) {
    const type = question && question.type;
    if (type === 'compare' || type === 'truefalse') return 'compare-logic';
    if (type === 'order') return 'order-logic';
    if (type === 'clock-set') return 'time-logic';
    if (type === 'money-pay') return 'money-logic';

    const correctDigits = digitsOnly(question && question.answer);
    const givenDigits = digitsOnly(userAnswer);
    if (!correctDigits || !givenDigits || correctDigits === givenDigits) return 'other';

    const diff = Math.abs(Number(correctDigits) - Number(givenDigits));
    if (diff === 10 || diff === 100) return 'carry-borrow';
    if (diff === 1) return 'off-by-one';
    if (
      correctDigits.length === givenDigits.length &&
      correctDigits.length > 1 &&
      correctDigits.split('').sort().join('') === givenDigits.split('').sort().join('')
    ) {
      return 'digit-swap';
    }
    return 'other';
  }

  function levelIndex(difficulty) {
    const idx = DIFFICULTY_ORDER.indexOf(difficulty);
    return idx < 0 ? 0 : idx;
  }

  function challengeDifficulty(base) {
    return DIFFICULTY_ORDER[Math.min(levelIndex(base) + 1, DIFFICULTY_ORDER.length - 1)];
  }

  /**
   * Tự điều chỉnh độ khó theo kết quả gần nhất: 3 câu đúng liên tiếp thì tăng 1 mức,
   * 2 câu sai liên tiếp thì giảm 1 mức. Luôn nằm trong [base - 1, base + 1] để vừa sức.
   */
  function adaptDifficulty(base, current, recentResults) {
    const baseIdx = levelIndex(base);
    const minIdx = Math.max(0, baseIdx - 1);
    const maxIdx = Math.min(DIFFICULTY_ORDER.length - 1, baseIdx + 1);
    const curIdx = Math.min(maxIdx, Math.max(minIdx, levelIndex(current)));
    const recent = Array.isArray(recentResults) ? recentResults : [];

    const lastThree = recent.slice(-3);
    if (lastThree.length === 3 && lastThree.every(Boolean) && curIdx < maxIdx) {
      return { difficulty: DIFFICULTY_ORDER[curIdx + 1], change: 'up' };
    }
    const lastTwo = recent.slice(-2);
    if (lastTwo.length === 2 && lastTwo.every((r) => !r) && curIdx > minIdx) {
      return { difficulty: DIFFICULTY_ORDER[curIdx - 1], change: 'down' };
    }
    return { difficulty: DIFFICULTY_ORDER[curIdx], change: null };
  }

  /* -------------------- Nhắc lại ngắt quãng (Leitner 1 - 3 - 7 ngày) -------------------- */

  function isDue(item, now) {
    const due = Number(item && item.due);
    return !Number.isFinite(due) || due <= now;
  }

  function nextReview(item, isCorrect, now) {
    const at = Number.isFinite(now) ? now : Date.now();
    const box = Math.max(0, Number(item && item.box) || 0);
    if (!isCorrect) return { box: 0, due: at };
    if (box >= REVIEW_INTERVAL_DAYS.length) return null;
    return { box: box + 1, due: at + REVIEW_INTERVAL_DAYS[box] * DAY_MS };
  }

  function countDue(queue, now) {
    const at = Number.isFinite(now) ? now : Date.now();
    return (Array.isArray(queue) ? queue : []).filter((item) => isDue(item, at)).length;
  }

  function pickReviewDeck(queue, now, max) {
    const at = Number.isFinite(now) ? now : Date.now();
    const limit = Number.isFinite(max) ? max : 10;
    return (Array.isArray(queue) ? queue : [])
      .filter((item) => isDue(item, at))
      .sort((a, b) => (Number(a.due) || 0) - (Number(b.due) || 0))
      .slice(0, limit);
  }

  /* -------------------- Nhật ký theo ngày -------------------- */

  function recordDaily(dailyLog, dateStr, isCorrect) {
    const log = Object.assign({}, dailyLog || {});
    const entry = Object.assign({ answered: 0, correct: 0 }, log[dateStr]);
    entry.answered += 1;
    if (isCorrect) entry.correct += 1;
    log[dateStr] = entry;

    const keys = Object.keys(log).sort();
    while (keys.length > 21) {
      delete log[keys.shift()];
    }
    return log;
  }

  function dateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function lastNDays(dailyLog, n, today) {
    const base = today && typeof today.getFullYear === 'function' ? today : new Date();
    const result = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
      const key = dateKey(d);
      const entry = (dailyLog && dailyLog[key]) || { answered: 0, correct: 0 };
      result.push({ date: key, answered: entry.answered, correct: entry.correct });
    }
    return result;
  }

  /* -------------------- Chỉ số tự tin toán học -------------------- */

  const pct = (num, den) => (den > 0 ? Math.round((num / den) * 100) : null);

  function confidenceReport(conf) {
    const c = Object.assign(
      { answered: 0, stretch: 0, afterWrong: 0, afterWrongCorrect: 0, hintUsed: 0 },
      conf
    );
    if (c.answered < MIN_CONFIDENCE_SAMPLE) {
      return { ready: false, courage: null, resilience: null, independence: null, overall: null };
    }
    const courage = pct(c.stretch, c.answered);
    const resilience = pct(c.afterWrongCorrect, c.afterWrong);
    const independence = 100 - pct(c.hintUsed, c.answered);
    const parts = [courage, resilience, independence].filter((v) => v !== null);
    const overall = Math.round(parts.reduce((sum, v) => sum + v, 0) / parts.length);
    return { ready: true, courage, resilience, independence, overall };
  }

  function confidenceLabel(score) {
    if (score === null || score === undefined) return 'Chưa đủ dữ liệu';
    if (score >= 75) return 'Rất tự tin';
    if (score >= 50) return 'Đang tự tin dần';
    return 'Cần động viên thêm';
  }

  /* -------------------- Kỹ năng yếu & Buổi Học Nhỏ -------------------- */

  function rankWeakTopics(topicStats, topics, minAttempts) {
    const need = Number.isFinite(minAttempts) ? minAttempts : 3;
    return (topics || [])
      .map((topic) => {
        const st = (topicStats && topicStats[topic.id]) || { attempts: 0, correct: 0 };
        return { topic, attempts: st.attempts, accuracy: pct(st.correct, st.attempts) };
      })
      .filter((row) => row.attempts >= need && row.accuracy < WEAK_ACCURACY_LIMIT)
      .sort((a, b) => a.accuracy - b.accuracy);
  }

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  /**
   * 5 câu cho một buổi 5 phút: 1 khởi động dễ, 2 câu vào điểm yếu,
   * 1 câu ôn lại câu từng sai (nếu có), 1 thử thách nhỉnh hơn một chút.
   */
  function buildMicroPlan({ topicIds, weakTopicIds, baseDifficulty, hasReview }) {
    const all = topicIds && topicIds.length ? topicIds : ['add-sub-100'];
    const weak = (weakTopicIds || []).filter((id) => all.includes(id));
    const strong = all.filter((id) => !weak.includes(id));
    const focusPool = weak.length ? weak : all;

    const plan = [
      { kind: 'warmup', topicId: pickRandom(strong.length ? strong : all), difficulty: 'easy' },
      { kind: 'weak', topicId: focusPool[0], difficulty: baseDifficulty },
      { kind: 'weak', topicId: focusPool[1 % focusPool.length], difficulty: baseDifficulty },
      hasReview
        ? { kind: 'review', topicId: pickRandom(all), difficulty: baseDifficulty }
        : { kind: 'weak', topicId: pickRandom(focusPool), difficulty: baseDifficulty },
      {
        kind: 'challenge',
        topicId: pickRandom(strong.length ? strong : all),
        difficulty: challengeDifficulty(baseDifficulty)
      }
    ];
    return plan;
  }

  const MICRO_KIND_LABELS = {
    warmup: '🌤️ Khởi động nhẹ nhàng',
    weak: '🎯 Luyện đúng chỗ cần',
    review: '🔁 Ôn lại câu từng sai',
    challenge: '🌟 Thử thách vừa sức hôm nay'
  };

  /* -------------------- Gợi ý "1 chạm" cho phụ huynh -------------------- */

  function parentWeeklyTips({ weakNames, dueCount, activeDays, topMistake, confidence }) {
    const tips = [];

    if (activeDays < 3) {
      tips.push('Cùng con ngồi học 1 Buổi Học Nhỏ (5 phút) vào một giờ cố định mỗi ngày, ít nhất 3 ngày trong tuần.');
    } else {
      tips.push('Khen con vì đã giữ được thói quen học đều. Hãy khen sự cố gắng, không chỉ khen điểm số.');
    }

    if (dueCount > 0) {
      tips.push(`Ngồi cạnh con ôn ${dueCount} câu đến hạn ôn lại; để con tự giải thích cách làm bằng lời của con.`);
    } else if (weakNames && weakNames.length) {
      tips.push(`Chơi một trò nhỏ về "${weakNames[0]}" ngoài đời thực (đếm tiền, xem giờ, chia bánh) để con thấy toán gần gũi.`);
    } else {
      tips.push('Cho con tự đặt một câu đố toán từ việc nhà (ví dụ: đếm đôi đũa, chia trái cây) rồi bố mẹ giải.');
    }

    if (topMistake && topMistake !== 'other') {
      tips.push(`Lỗi con hay gặp nhất: "${MISTAKE_TYPES[topMistake].name}". ${MISTAKE_TYPES[topMistake].tip}`);
    } else if (confidence && confidence.ready && confidence.resilience !== null && confidence.resilience < 50) {
      tips.push('Khi con làm sai, hãy nói "Sai là cách não mình học" rồi cùng con thử lại; đừng vội chỉ đáp án.');
    } else {
      tips.push('Hỏi con: "Hôm nay con thấy câu nào thú vị nhất?" để giữ cảm xúc tích cực với môn toán.');
    }

    return tips.slice(0, 3);
  }

  /* -------------------- Bảo toàn & nâng cấp state tiến độ cũ -------------------- */

  function uniqueStrings(list, fallback) {
    const arr = Array.isArray(list) ? list : fallback;
    return Array.from(new Set(arr.filter((v) => typeof v === 'string' && v)));
  }

  function migrateProgressState(parsed, base, validDifficulties) {
    const src = parsed && typeof parsed === 'object' ? parsed : {};
    const merged = Object.assign({}, base, src);
    merged.topicStats = Object.assign({}, base.topicStats, src.topicStats || {});
    merged.unlockedBadges = uniqueStrings(src.unlockedBadges, []);
    merged.mistakesQueue = Array.isArray(src.mistakesQueue) ? src.mistakesQueue : [];
    merged.mistakeTypes = src.mistakeTypes && typeof src.mistakeTypes === 'object' ? src.mistakeTypes : {};
    merged.dailyLog = src.dailyLog && typeof src.dailyLog === 'object' ? src.dailyLog : {};
    merged.confidence = Object.assign({}, base.confidence, src.confidence || {});
    merged.gentleMode = src.gentleMode === undefined ? true : Boolean(src.gentleMode);
    merged.microDone = Number.isFinite(merged.microDone) ? merged.microDone : 0;
    merged.stretchCorrect = Number.isFinite(merged.stretchCorrect) ? merged.stretchCorrect : 0;
    merged.expertCorrectCount = Number.isFinite(merged.expertCorrectCount) ? merged.expertCorrectCount : 0;

    if (Array.isArray(validDifficulties) && !validDifficulties.includes(merged.selectedDifficulty)) {
      merged.selectedDifficulty = base.selectedDifficulty || 'easy';
    }

    const baseHeroes = Array.isArray(base.unlockedHeroes) ? base.unlockedHeroes : [];
    merged.unlockedHeroes = uniqueStrings([...baseHeroes, ...(Array.isArray(src.unlockedHeroes) ? src.unlockedHeroes : []), merged.heroAvatar], baseHeroes);

    const baseThemes = Array.isArray(base.unlockedThemes) ? base.unlockedThemes : ['sunny'];
    merged.unlockedThemes = uniqueStrings([...baseThemes, ...(Array.isArray(src.unlockedThemes) ? src.unlockedThemes : [])], baseThemes);
    if (!merged.unlockedThemes.includes(merged.activeTheme)) {
      merged.activeTheme = base.activeTheme || 'sunny';
    }

    merged.dailyChallengeDate = typeof src.dailyChallengeDate === 'string' ? src.dailyChallengeDate : '';
    merged.dailyChallengeDone = Boolean(src.dailyChallengeDone && merged.dailyChallengeDate === src.dailyChallengeDate);

    return merged;
  }

  global.LearningEngine = {
    DAY_MS,
    REVIEW_INTERVAL_DAYS,
    MISTAKE_TYPES,
    MICRO_KIND_LABELS,
    classifyMistake,
    challengeDifficulty,
    adaptDifficulty,
    isDue,
    nextReview,
    countDue,
    pickReviewDeck,
    recordDaily,
    dateKey,
    lastNDays,
    confidenceReport,
    confidenceLabel,
    rankWeakTopics,
    buildMicroPlan,
    parentWeeklyTips,
    migrateProgressState
  };
})(window);

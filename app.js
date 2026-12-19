/**
 * app.js — Bộ điều khiển chính của Vương Quốc Toán Học Lớp 2
 * Bao gồm: Quản lý tiến độ (localStorage), nhiều chế độ chơi,
 * Đấu Trường Quái Vật RPG, Thử Thách 60 Giây, Bảng Nháp vẽ tay & Pháo hoa.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'vuong_quoc_toan_2_state_v1';
  const DAILY_QUEST_TARGET = 10;
  const XP_PER_LEVEL = 100;
  const DIFFICULTY_ORDER = Object.keys(window.MathCurriculum.DIFF_LABELS);
  const TOWER_FLOORS = 10;
  const QUESTIONS_PER_FLOOR = 3;

  const {
    TOPICS,
    BADGES,
    MONSTERS,
    SHOP_HEROES,
    SHOP_THEMES,
    DIFF_LABELS,
    renderClockSvg,
    formatVnd,
    BILL_STYLES,
    getTowerDifficulty,
    generateQuestion,
    generateMixedQuestion,
    generateTreasureQuestions
  } = window.MathCurriculum;

  const Sound = window.SoundFX;
  const Learn = window.LearningEngine;

  const ENCOURAGE_WRONG = [
    'Không sao đâu, sai là cách não mình học!',
    'Gần đúng rồi, mình cùng xem lại nhé!',
    'Bé đã dám thử, thế là giỏi rồi!',
    'Mỗi lần sai là một lần mạnh hơn!'
  ];
  const MAX_QUEUE = 25;
  const MICRO_QUESTIONS = 5;
  const GENTLE_SPEED_QUESTIONS = 10;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function pickOne(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  /* -------------------- DOM REFERENCES -------------------- */
  const $ = (id) => document.getElementById(id);

  const els = {
    confettiCanvas: $('confettiCanvas'),
    homeLogoBtn: $('homeLogoBtn'),
    heroAvatarMini: $('heroAvatarMini'),
    playerNameDisplay: $('playerNameDisplay'),
    levelDisplay: $('levelDisplay'),
    xpBarFill: $('xpBarFill'),
    totalStarsDisplay: $('totalStarsDisplay'),
    dailyStreakDisplay: $('dailyStreakDisplay'),
    soundToggleBtn: $('soundToggleBtn'),
    profileBtn: $('profileBtn'),

    homeView: $('homeView'),
    playView: $('playView'),

    greetingBadge: $('greetingBadge'),
    quickAdventureBtn: $('quickAdventureBtn'),
    reviewMistakesBtn: $('reviewMistakesBtn'),
    mistakeCountBadge: $('mistakeCountBadge'),
    questSubtitle: $('questSubtitle'),
    dailyQuestFill: $('dailyQuestFill'),
    dailyQuestText: $('dailyQuestText'),
    dailyQuestReward: $('dailyQuestReward'),

    startBattleCard: $('startBattleCard'),
    startSpeedCard: $('startSpeedCard'),
    startTowerCard: $('startTowerCard'),
    speedBestScore: $('speedBestScore'),
    topicsGrid: $('topicsGrid'),
    badgesGrid: $('badgesGrid'),
    badgeProgressText: $('badgeProgressText'),

    exitPlayBtn: $('exitPlayBtn'),
    playModeTitle: $('playModeTitle'),
    progressWrap: $('progressWrap'),
    sessionProgressFill: $('sessionProgressFill'),
    sessionProgressText: $('sessionProgressText'),
    timerWrap: $('timerWrap'),
    timerText: $('timerText'),
    comboBadge: $('comboBadge'),
    sessionStarsText: $('sessionStarsText'),
    toggleScratchpadBtn: $('toggleScratchpadBtn'),

    battleArena: $('battleArena'),
    battleHeroAvatar: $('battleHeroAvatar'),
    battleHeroName: $('battleHeroName'),
    heroHpFill: $('heroHpFill'),
    heroHpText: $('heroHpText'),
    battleStageText: $('battleStageText'),
    monsterName: $('monsterName'),
    monsterHpFill: $('monsterHpFill'),
    monsterHpText: $('monsterHpText'),
    monsterAvatar: $('monsterAvatar'),

    workspaceGrid: $('workspaceGrid'),
    questionCard: $('questionCard'),
    questionTopicTag: $('questionTopicTag'),
    questionDiffTag: $('questionDiffTag'),
    questionPrompt: $('questionPrompt'),
    questionVisual: $('questionVisual'),
    choicesGrid: $('choicesGrid'),
    inputAnswerArea: $('inputAnswerArea'),
    numericAnswerInput: $('numericAnswerInput'),
    answerUnitLabel: $('answerUnitLabel'),
    submitNumericBtn: $('submitNumericBtn'),
    virtualKeypad: $('virtualKeypad'),
    feedbackBanner: $('feedbackBanner'),
    feedbackTitle: $('feedbackTitle'),
    feedbackExplain: $('feedbackExplain'),
    nextQuestionBtn: $('nextQuestionBtn'),
    hintBtn: $('hintBtn'),
    hintBox: $('hintBox'),
    hintContent: $('hintContent'),

    scratchpadPanel: $('scratchpadPanel'),
    eraserBtn: $('eraserBtn'),
    clearPadBtn: $('clearPadBtn'),
    scratchpadCanvas: $('scratchpadCanvas'),

    summaryModal: $('summaryModal'),
    summaryTrophy: $('summaryTrophy'),
    summaryTitle: $('summaryTitle'),
    summarySubtitle: $('summarySubtitle'),
    summaryAccuracy: $('summaryAccuracy'),
    summaryCorrect: $('summaryCorrect'),
    summaryStars: $('summaryStars'),
    newBadgesEarned: $('newBadgesEarned'),
    playAgainBtn: $('playAgainBtn'),
    backHomeFromSummaryBtn: $('backHomeFromSummaryBtn'),

    profileModal: $('profileModal'),
    closeProfileBtn: $('closeProfileBtn'),
    studentNameInput: $('studentNameInput'),
    saveNameBtn: $('saveNameBtn'),
    heroSelector: $('heroSelector'),
    topicStatsList: $('topicStatsList'),
    resetProgressBtn: $('resetProgressBtn'),

    startMicroCard: $('startMicroCard'),
    microPlanText: $('microPlanText'),
    gentleToggleBtn: $('gentleToggleBtn'),
    gentleStatusText: $('gentleStatusText'),
    confidenceSummary: $('confidenceSummary'),
    openParentFromHomeBtn: $('openParentFromHomeBtn'),
    parentBtn: $('parentBtn'),
    parentModal: $('parentModal'),
    closeParentBtn: $('closeParentBtn'),
    parentReport: $('parentReport'),
    exportProgressBtn: $('exportProgressBtn'),
    importProgressInput: $('importProgressInput'),
    speakBtn: $('speakBtn'),
    feedbackTip: $('feedbackTip'),
    shopBtn: $('shopBtn'),
    startTreasureBtn: $('startTreasureBtn'),
    treasureBtnText: $('treasureBtnText'),
    clockSetArea: $('clockSetArea'),
    clockSetVisual: $('clockSetVisual'),
    clockControls: $('clockControls'),
    submitClockBtn: $('submitClockBtn'),
    moneyPayArea: $('moneyPayArea'),
    moneySelectedTotal: $('moneySelectedTotal'),
    clearBillsBtn: $('clearBillsBtn'),
    selectedBillsRow: $('selectedBillsRow'),
    moneyTray: $('moneyTray'),
    submitMoneyBtn: $('submitMoneyBtn'),
    shopModal: $('shopModal'),
    closeShopBtn: $('closeShopBtn'),
    shopStarsBalance: $('shopStarsBalance'),
    shopHeroesGrid: $('shopHeroesGrid'),
    shopThemesGrid: $('shopThemesGrid')
  };

  /* -------------------- STATE MANAGEMENT -------------------- */
  function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function createDefaultState() {
    const topicStats = {};
    TOPICS.forEach((t) => {
      topicStats[t.id] = { attempts: 0, correct: 0 };
    });
    return {
      playerName: 'Bé Minh',
      heroAvatar: '🦁',
      xp: 0,
      level: 1,
      totalStars: 0,
      dailyStreak: 1,
      lastActiveDate: getTodayStr(),
      dailyQuestProgress: 0,
      dailyQuestDate: getTodayStr(),
      dailyQuestClaimed: false,
      soundEnabled: true,
      selectedDifficulty: 'easy',
      expertCorrectCount: 0,
      speedBestScore: 0,
      battleStage: 1,
      topicStats,
      unlockedBadges: [],
      mistakesQueue: [],
      gentleMode: true,
      mistakeTypes: {},
      dailyLog: {},
      confidence: { answered: 0, stretch: 0, afterWrong: 0, afterWrongCorrect: 0, hintUsed: 0 },
      microDone: 0,
      stretchCorrect: 0,
      unlockedHeroes: SHOP_HEROES.filter((h) => h.price === 0).map((h) => h.id),
      unlockedThemes: SHOP_THEMES.filter((t) => t.price === 0).map((t) => t.id),
      activeTheme: 'sunny',
      dailyChallengeDate: '',
      dailyChallengeDone: false
    };
  }

  function normalizeState(parsed) {
    const base = createDefaultState();
    const migrated = Learn.migrateProgressState(parsed, base, DIFFICULTY_ORDER);
    return syncDailyRollover(migrated);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return normalizeState(JSON.parse(raw));
    } catch (_) {
      return createDefaultState();
    }
  }

  function syncDailyRollover(st) {
    const today = getTodayStr();
    if (st.dailyQuestDate !== today) {
      // Kiểm tra chuỗi ngày liên tiếp
      const prev = new Date(st.lastActiveDate + 'T00:00:00');
      const now = new Date(today + 'T00:00:00');
      const diffDays = Math.round((now - prev) / 86400000);
      if (diffDays === 1) {
        st.dailyStreak += 1;
      } else if (diffDays > 1) {
        st.dailyStreak = 1;
      }
      st.dailyQuestProgress = 0;
      st.dailyQuestDate = today;
      st.dailyQuestClaimed = false;
      st.dailyChallengeDone = false;
      st.lastActiveDate = today;
    }
    return st;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  }

  let state = loadState();
  Sound.setEnabled(state.soundEnabled);

  /* -------------------- SESSION STATE -------------------- */
  let session = null;
  let timerInterval = null;
  let autoAdvanceTimeout = null;

  function clearSessionTimers() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (autoAdvanceTimeout) {
      clearTimeout(autoAdvanceTimeout);
      autoAdvanceTimeout = null;
    }
  }

  /* -------------------- TOPBAR & HOME RENDER -------------------- */
  function getGreetingText() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Chào buổi sáng, nhà thám hiểm nhí! ☀️';
    if (hour < 18) return 'Chào buổi chiều! Sẵn sàng chinh phục toán chưa? 🚀';
    return 'Chào buổi tối! Luyện tập vài câu thật vui nào! 🌙';
  }

  function renderTopbar() {
    els.heroAvatarMini.textContent = state.heroAvatar;
    els.playerNameDisplay.textContent = state.playerName;
    els.levelDisplay.textContent = `Cấp ${state.level}`;
    const xpInLevel = state.xp % XP_PER_LEVEL;
    els.xpBarFill.style.width = `${Math.min(100, (xpInLevel / XP_PER_LEVEL) * 100)}%`;
    els.totalStarsDisplay.textContent = state.totalStars;
    els.dailyStreakDisplay.textContent = `${state.dailyStreak} ngày`;
    els.soundToggleBtn.textContent = state.soundEnabled ? '🔊' : '🔇';
  }

  function applyTheme() {
    document.body.dataset.theme = state.activeTheme || 'sunny';
  }

  function renderHome() {
    syncDailyRollover(state);
    applyTheme();
    renderTopbar();

    els.greetingBadge.textContent = getGreetingText();
    els.speedBestScore.textContent = state.speedBestScore;
    const treasureClaimedToday = state.dailyChallengeDate === getTodayStr() && state.dailyChallengeDone;
    els.treasureBtnText.textContent = treasureClaimedToday
      ? 'Rương Kho Báu Hôm Nay (Đã nhận · Chơi lại)'
      : 'Rương Kho Báu Hôm Nay (+30 ⭐)';

    // Review mistakes button
    const mCount = state.mistakesQueue.length;
    if (mCount > 0) {
      const dueNow = Learn.countDue(state.mistakesQueue, Date.now());
      els.reviewMistakesBtn.classList.remove('hidden');
      els.mistakeCountBadge.textContent = dueNow > 0 ? dueNow : mCount;
    } else {
      els.reviewMistakesBtn.classList.add('hidden');
    }

    // Daily quest
    const qProg = Math.min(state.dailyQuestProgress, DAILY_QUEST_TARGET);
    els.dailyQuestFill.style.width = `${(qProg / DAILY_QUEST_TARGET) * 100}%`;
    els.dailyQuestText.textContent = `${qProg} / ${DAILY_QUEST_TARGET}`;
    if (state.dailyQuestClaimed) {
      els.questSubtitle.textContent = 'Đã hoàn thành nhiệm vụ hôm nay!';
      els.dailyQuestReward.textContent = '🎉 Tuyệt vời! Bé đã nhận +50 ⭐ hôm nay';
    } else {
      els.questSubtitle.textContent = `Hoàn thành ${DAILY_QUEST_TARGET} câu hỏi đúng`;
      els.dailyQuestReward.textContent = 'Phần thưởng: +50 ⭐ & Huy hiệu Chăm Chỉ';
    }

    // Difficulty buttons
    document.querySelectorAll('.diff-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.diff === state.selectedDifficulty);
      btn.setAttribute('aria-pressed', String(btn.dataset.diff === state.selectedDifficulty));
    });

    // 8 Topics grid
    const weakIds = new Set(Learn.rankWeakTopics(state.topicStats, TOPICS).map((row) => row.topic.id));
    els.topicsGrid.innerHTML = TOPICS.map((topic) => {
      const stat = state.topicStats[topic.id] || { attempts: 0, correct: 0 };
      const pct = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
      const weakMark = weakIds.has(topic.id) ? ' · 🎯 nên luyện' : '';
      return `
        <button type="button" class="topic-card" data-topic-id="${topic.id}">
          <div class="topic-card-top">
            <span class="topic-icon" style="background:${topic.color};">${topic.icon}</span>
            <span class="topic-mastery-pill">${stat.attempts > 0 ? `${pct}% đúng${weakMark}` : 'Mới'}</span>
          </div>
          <h3>${topic.name}</h3>
          <p>${topic.desc}</p>
          <div class="topic-bar-track">
            <div class="topic-bar-fill" style="width:${pct}%"></div>
          </div>
        </button>
      `;
    }).join('');

    // 8 Badges grid
    const unlockedSet = new Set(state.unlockedBadges);
    els.badgeProgressText.textContent = `Đã mở khóa ${unlockedSet.size} / ${BADGES.length} huy hiệu`;
    els.badgesGrid.innerHTML = BADGES.map((b) => {
      const isUnlocked = unlockedSet.has(b.id);
      return `
        <div class="badge-item ${isUnlocked ? 'unlocked' : 'locked'}">
          <span class="badge-emoji">${isUnlocked ? b.emoji : '🔒'}</span>
          <div class="badge-info">
            <strong>${b.name}</strong>
            <small>${b.desc}</small>
          </div>
        </div>
      `;
    }).join('');

    renderCoach();
  }

  function getReviewDeck(max) {
    const due = Learn.pickReviewDeck(state.mistakesQueue, Date.now(), max);
    if (due.length > 0) return due;
    return state.mistakesQueue
      .slice()
      .sort((a, b) => (Number(a.due) || 0) - (Number(b.due) || 0))
      .slice(0, max);
  }

  function renderCoach() {
    const weak = Learn.rankWeakTopics(state.topicStats, TOPICS);
    els.microPlanText.textContent = weak.length
      ? `5 câu · khoảng 5 phút · tập trung: ${weak[0].topic.name}`
      : '5 câu · khoảng 5 phút · khởi động, luyện tập, ôn lại và 1 thử thách vừa sức';

    els.gentleToggleBtn.textContent = state.gentleMode ? 'Đang bật' : 'Đang tắt';
    els.gentleToggleBtn.classList.toggle('on', state.gentleMode);
    els.gentleToggleBtn.setAttribute('aria-pressed', String(state.gentleMode));
    els.gentleStatusText.textContent = state.gentleMode
      ? 'Không đếm giờ, không mất máu khi sai. Chỉ cần dám thử là giỏi!'
      : 'Bật chế độ này để học thư thả, không áp lực thời gian.';

    const report = Learn.confidenceReport(state.confidence);
    els.confidenceSummary.textContent = report.ready
      ? `Tự tin toán: ${report.overall}/100 · ${Learn.confidenceLabel(report.overall)}`
      : 'Làm thêm vài câu để xem chỉ số Tự Tin Toán Học của bé';
  }

  /* -------------------- VIEW SWITCHING -------------------- */
  function showView(viewName) {
    if (viewName === 'home') {
      clearSessionTimers();
      els.homeView.classList.add('active');
      els.playView.classList.remove('active');
      renderHome();
    } else {
      els.homeView.classList.remove('active');
      els.playView.classList.add('active');
    }
  }

  /* -------------------- BADGES & PROGRESSION -------------------- */
  function unlockBadge(badgeId) {
    if (state.unlockedBadges.includes(badgeId)) return false;
    state.unlockedBadges.push(badgeId);
    if (session && !session.newBadges.includes(badgeId)) {
      session.newBadges.push(badgeId);
    }
    Sound.playBadge();
    return true;
  }

  function checkAllBadges() {
    if (session && session.correctCount >= 1) unlockBadge('first-step');
    if (state.dailyQuestClaimed) unlockBadge('daily-hero');
    if (session && session.maxCombo >= 5) unlockBadge('combo-master');
    if (state.totalStars >= 200) unlockBadge('star-collector');
    if (state.level >= 5) unlockBadge('math-crown');
    if (state.expertCorrectCount >= 15) unlockBadge('genius-solver');

    const practicedAll = TOPICS.every((t) => (state.topicStats[t.id]?.attempts || 0) > 0);
    if (practicedAll) unlockBadge('all-rounder');

    if (state.microDone >= 1) unlockBadge('micro-hero');
    if (state.confidence.afterWrongCorrect >= 5) unlockBadge('bounce-back');
    if (state.stretchCorrect >= 5) unlockBadge('brave-heart');
    const activeDays = Learn.lastNDays(state.dailyLog, 7).filter((day) => day.answered > 0).length;
    if (activeDays >= 3) unlockBadge('steady-3');
  }

  function grantReward(stars, xp) {
    state.totalStars += stars;
    state.xp += xp;
    const newLevel = Math.floor(state.xp / XP_PER_LEVEL) + 1;
    if (newLevel > state.level) {
      state.level = newLevel;
      launchConfetti(70);
    }
  }

  /* -------------------- SESSION START -------------------- */
  function startSession({ mode, topicId = null }) {
    clearSessionTimers();
    Sound.playClick();

    const difficulty = state.selectedDifficulty;
    const gentle = Boolean(state.gentleMode);
    const reviewDeck = mode === 'mistakes' ? getReviewDeck(10) : [];
    const treasureDeck = mode === 'treasure' ? generateTreasureQuestions(difficulty) : [];
    let totalQuestions = 999;
    if (mode === 'practice') totalQuestions = 10;
    else if (mode === 'micro') totalQuestions = MICRO_QUESTIONS;
    else if (mode === 'treasure') totalQuestions = treasureDeck.length;
    else if (mode === 'tower') totalQuestions = TOWER_FLOORS * QUESTIONS_PER_FLOOR;
    else if (mode === 'mistakes') totalQuestions = reviewDeck.length;
    else if (mode === 'speed' && gentle) totalQuestions = GENTLE_SPEED_QUESTIONS;

    let microPlan = [];
    let microReviewPool = [];
    if (mode === 'micro') {
      microReviewPool = Learn.pickReviewDeck(state.mistakesQueue, Date.now(), 3);
      microPlan = Learn.buildMicroPlan({
        topicIds: TOPICS.map((t) => t.id),
        weakTopicIds: Learn.rankWeakTopics(state.topicStats, TOPICS).map((row) => row.topic.id),
        baseDifficulty: difficulty,
        hasReview: microReviewPool.length > 0
      });
    }

    const monsterIndex = ((state.battleStage - 1) % MONSTERS.length);
    const monster = MONSTERS[monsterIndex];

    session = {
      mode,
      topicId,
      difficulty,
      totalQuestions,
      orderSelection: [],
      currentIndex: 0,
      attempts: 0,
      correctCount: 0,
      starsEarned: 0,
      combo: 0,
      maxCombo: 0,
      speedScore: 0,
      timeLeft: 60,
      heroHp: 100,
      heroMaxHp: 100,
      monster,
      monsterHp: monster.hp,
      monsterMaxHp: monster.hp,
      currentQuestion: null,
      answered: false,
      newBadges: [],
      mistakesDeck: reviewDeck,
      treasureDeck,
      clockTime: { hour: 12, minute: 0 },
      selectedBills: [],
      gentle,
      currentDifficulty: difficulty,
      recentResults: [],
      seenPrompts: new Set(),
      plan: microPlan,
      microReviewPool,
      currentStep: null,
      lastWasWrong: false,
      hintUsed: false
    };

    // Setup Play Topbar UI
    els.comboBadge.classList.add('hidden');
    els.sessionStarsText.textContent = '0';
    els.summaryModal.classList.add('hidden');

    if (mode === 'practice') {
      const topicObj = TOPICS.find((t) => t.id === topicId);
      els.playModeTitle.textContent = `${topicObj ? topicObj.icon : '📚'} ${topicObj ? topicObj.name : 'Luyện Tập'}`;
      els.progressWrap.classList.remove('hidden');
      els.timerWrap.classList.add('hidden');
      els.battleArena.classList.add('hidden');
    } else if (mode === 'micro') {
      els.playModeTitle.textContent = '🌱 Buổi Học Nhỏ 5 Phút';
      els.progressWrap.classList.remove('hidden');
      els.timerWrap.classList.add('hidden');
      els.battleArena.classList.add('hidden');
    } else if (mode === 'mistakes') {
      els.playModeTitle.textContent = '🛠️ Ôn Tập Câu Làm Sai';
      els.progressWrap.classList.remove('hidden');
      els.timerWrap.classList.add('hidden');
      els.battleArena.classList.add('hidden');
    } else if (mode === 'battle') {
      els.playModeTitle.textContent = '⚔️ Đấu Trường Quái Vật';
      els.progressWrap.classList.add('hidden');
      els.timerWrap.classList.add('hidden');
      els.battleArena.classList.remove('hidden');
      renderBattleArena();
    } else if (mode === 'speed') {
      els.battleArena.classList.add('hidden');
      if (gentle) {
        els.playModeTitle.textContent = '⚡ Tính Nhanh Thư Thả';
        els.progressWrap.classList.remove('hidden');
        els.timerWrap.classList.add('hidden');
      } else {
        els.playModeTitle.textContent = '⚡ Thử Thách 60 Giây';
        els.progressWrap.classList.add('hidden');
        els.timerWrap.classList.remove('hidden');
        els.timerText.textContent = '60s';
        startSpeedTimer();
      }
    } else if (mode === 'tower') {
      els.playModeTitle.textContent = '🗼 Leo Tháp Trí Tuệ';
      els.progressWrap.classList.remove('hidden');
      els.timerWrap.classList.add('hidden');
      els.battleArena.classList.add('hidden');
    } else if (mode === 'treasure') {
      els.playModeTitle.textContent = '🏴‍☠️ Rương Kho Báu Hôm Nay';
      els.progressWrap.classList.remove('hidden');
      els.timerWrap.classList.add('hidden');
      els.battleArena.classList.add('hidden');
    }

    showView('play');
    loadNextQuestion();
  }

  function renderBattleArena() {
    if (!session || session.mode !== 'battle') return;
    const m = session.monster;
    els.battleHeroAvatar.textContent = state.heroAvatar;
    els.battleHeroName.textContent = state.playerName;
    els.heroHpFill.style.width = `${Math.max(0, (session.heroHp / session.heroMaxHp) * 100)}%`;
    els.heroHpText.textContent = `HP: ${Math.max(0, session.heroHp)} / ${session.heroMaxHp}`;

    els.battleStageText.textContent = `Ải ${m.stage}: ${m.land}`;
    els.monsterName.textContent = m.name;
    els.monsterAvatar.textContent = m.avatar;
    els.monsterHpFill.style.width = `${Math.max(0, (session.monsterHp / session.monsterMaxHp) * 100)}%`;
    els.monsterHpText.textContent = `HP: ${Math.max(0, session.monsterHp)} / ${session.monsterMaxHp}`;
  }

  function startSpeedTimer() {
    timerInterval = setInterval(() => {
      if (!session || session.mode !== 'speed') return;
      session.timeLeft -= 1;
      els.timerText.textContent = `${session.timeLeft}s`;
      if (session.timeLeft <= 5 && session.timeLeft > 0) {
        Sound.playTick();
      }
      if (session.timeLeft <= 0) {
        clearSessionTimers();
        finishSession(true);
      }
    }, 1000);
  }

  /* -------------------- QUESTION RENDERING -------------------- */
  function loadNextQuestion() {
    if (!session) return;

    const finiteModes = ['practice', 'tower', 'micro', 'treasure'];
    if (finiteModes.includes(session.mode) && session.currentIndex >= session.totalQuestions) {
      finishSession(true);
      return;
    }
    if (session.mode === 'speed' && session.gentle && session.currentIndex >= session.totalQuestions) {
      finishSession(true);
      return;
    }
    if (session.mode === 'mistakes' && session.currentIndex >= session.mistakesDeck.length) {
      finishSession(true);
      return;
    }

    const genOptions = { avoidPrompts: session.seenPrompts };
    let q;
    session.currentStep = null;
    if (session.mode === 'mistakes') {
      q = session.mistakesDeck[session.currentIndex];
    } else if (session.mode === 'treasure') {
      q = session.treasureDeck[session.currentIndex];
    } else if (session.mode === 'practice') {
      q = generateQuestion(session.topicId, session.currentDifficulty, genOptions);
    } else if (session.mode === 'micro') {
      const step = session.plan[session.currentIndex];
      session.currentStep = step;
      if (step.kind === 'review' && session.microReviewPool.length > 0) {
        q = session.microReviewPool.shift();
      } else {
        q = generateQuestion(step.topicId, step.difficulty, genOptions);
      }
    } else if (session.mode === 'tower') {
      const floor = Math.floor(session.currentIndex / QUESTIONS_PER_FLOOR) + 1;
      const towerDifficulty = getTowerDifficulty(session.difficulty, floor);
      q = generateMixedQuestion(towerDifficulty, genOptions);
    } else if (session.mode === 'speed') {
      q = generateMixedQuestion(session.difficulty, { forceChoice: true, speedMode: true, avoidPrompts: session.seenPrompts });
    } else {
      q = generateMixedQuestion(session.difficulty, genOptions);
    }

    session.seenPrompts.add(q.prompt);
    if (session.seenPrompts.size > 60) {
      session.seenPrompts.delete(session.seenPrompts.values().next().value);
    }

    session.currentQuestion = q;
    session.answered = false;
    session.orderSelection = [];
    session.hintUsed = false;

    if (session.mode === 'tower') {
      const floor = Math.floor(session.currentIndex / QUESTIONS_PER_FLOOR) + 1;
      els.playModeTitle.textContent = `🗼 Leo Tháp · Tầng ${floor}/${TOWER_FLOORS}`;
    }

    // Update progress bar
    const showsProgress = ['practice', 'mistakes', 'tower', 'micro', 'treasure'].includes(session.mode) || (session.mode === 'speed' && session.gentle);
    if (showsProgress) {
      const total = session.mode === 'mistakes' ? session.mistakesDeck.length : session.totalQuestions;
      els.sessionProgressFill.style.width = `${(session.currentIndex / total) * 100}%`;
      if (session.mode === 'tower') {
        const floor = Math.floor(session.currentIndex / QUESTIONS_PER_FLOOR) + 1;
        const floorQuestion = (session.currentIndex % QUESTIONS_PER_FLOOR) + 1;
        els.sessionProgressText.textContent = `Tầng ${floor}/${TOWER_FLOORS} · Câu ${floorQuestion}/${QUESTIONS_PER_FLOOR}`;
      } else {
        els.sessionProgressText.textContent = `Câu ${session.currentIndex + 1} / ${total}`;
      }
    }

    // Meta & prompt
    els.questionTopicTag.textContent = q.topicName;
    els.questionDiffTag.textContent = session.currentStep
      ? `${Learn.MICRO_KIND_LABELS[session.currentStep.kind]} · ${q.diffLabel || DIFF_LABELS[session.difficulty]}`
      : q.diffLabel || DIFF_LABELS[session.difficulty];
    els.questionPrompt.textContent = q.prompt;

    // Visual
    if (q.visualHtml) {
      els.questionVisual.innerHTML = q.visualHtml;
      els.questionVisual.classList.remove('hidden');
    } else {
      els.questionVisual.innerHTML = '';
      els.questionVisual.classList.add('hidden');
    }

    // Reset feedback & hint
    els.feedbackBanner.classList.add('hidden');
    els.feedbackBanner.classList.remove('success', 'error');
    els.feedbackTip.textContent = '';
    els.feedbackTip.classList.add('hidden');
    els.hintBox.classList.add('hidden');
    els.hintContent.innerHTML = q.hintHtml || 'Bé hãy đọc kỹ đề bài và tính cẩn thận từng bước nhé!';

    // Render answer area
    els.clockSetArea.classList.add('hidden');
    els.moneyPayArea.classList.add('hidden');
    if (q.type === 'input') {
      els.choicesGrid.classList.add('hidden');
      els.choicesGrid.innerHTML = '';
      els.inputAnswerArea.classList.remove('hidden');
      els.numericAnswerInput.value = '';
      els.numericAnswerInput.disabled = false;
      els.submitNumericBtn.disabled = false;
      if (q.unit) {
        els.answerUnitLabel.textContent = q.unit;
        els.answerUnitLabel.classList.remove('hidden');
      } else {
        els.answerUnitLabel.classList.add('hidden');
      }
      setTimeout(() => els.numericAnswerInput.focus(), 40);
    } else if (q.type === 'clock-set') {
      els.choicesGrid.classList.add('hidden');
      els.choicesGrid.innerHTML = '';
      els.inputAnswerArea.classList.add('hidden');
      els.clockSetArea.classList.remove('hidden');
      const [hStr, mStr] = String(q.initialTime || '12:00').split(':');
      session.clockTime = {
        hour: Math.min(12, Math.max(1, Number(hStr) || 12)),
        minute: Number(mStr) || 0
      };
      const step = q.stepMinutes || 15;
      els.clockControls.innerHTML = `
        <button type="button" class="clock-ctrl-btn" data-delta="-60">⏪ -1 giờ</button>
        <button type="button" class="clock-ctrl-btn" data-delta="60">+1 giờ ⏩</button>
        <button type="button" class="clock-ctrl-btn" data-delta="${-step}">◀️ -${step} phút</button>
        <button type="button" class="clock-ctrl-btn" data-delta="${step}">+${step} phút ▶️</button>
      `;
      els.submitClockBtn.disabled = false;
      renderInteractiveClock();
    } else if (q.type === 'money-pay') {
      els.choicesGrid.classList.add('hidden');
      els.choicesGrid.innerHTML = '';
      els.inputAnswerArea.classList.add('hidden');
      els.moneyPayArea.classList.remove('hidden');
      session.selectedBills = [];
      const bills = q.billChoices && q.billChoices.length ? q.billChoices : [1000, 2000, 5000, 10000];
      els.moneyTray.innerHTML = bills
        .map(
          (val) =>
            `<button type="button" class="money-bill-btn" data-bill="${val}" style="${BILL_STYLES[val] || ''}">+ ${formatVnd(val)}</button>`
        )
        .join('');
      els.clearBillsBtn.disabled = false;
      els.submitMoneyBtn.disabled = false;
      renderMoneyWallet();
    } else {
      els.inputAnswerArea.classList.add('hidden');
      els.choicesGrid.classList.remove('hidden');
      const letters = ['A', 'B', 'C', 'D'];
      els.choicesGrid.innerHTML = q.choices
        .map(
          (choice, i) => `
          <button type="button" class="choice-btn" data-choice-index="${i}">
            <span class="choice-letter">${q.type === 'order' ? i + 1 : (letters[i] || i + 1)}</span>
            <span class="choice-text">${choice}</span>
          </button>
        `
        )
        .join('');
    }
  }

  function renderInteractiveClock() {
    if (!session) return;
    const { hour, minute } = session.clockTime;
    els.clockSetVisual.innerHTML = renderClockSvg(hour, minute);
  }

  function shiftInteractiveClock(deltaMinutes) {
    if (!session || session.answered) return;
    const curTotal = (session.clockTime.hour % 12) * 60 + session.clockTime.minute;
    const nextTotal = ((curTotal + deltaMinutes) % 720 + 720) % 720;
    const nextHour = Math.floor(nextTotal / 60) || 12;
    const nextMin = nextTotal % 60;
    session.clockTime = { hour: nextHour, minute: nextMin };
    renderInteractiveClock();
  }

  function renderMoneyWallet() {
    if (!session) return;
    const total = session.selectedBills.reduce((s, v) => s + v, 0);
    els.moneySelectedTotal.textContent = formatVnd(total);
    if (session.selectedBills.length === 0) {
      els.selectedBillsRow.innerHTML = '<span class="money-empty-hint">Chạm vào tờ tiền bên dưới để bỏ vào ví...</span>';
      return;
    }
    els.selectedBillsRow.innerHTML = session.selectedBills
      .map(
        (val, idx) =>
          `<button type="button" class="money-bill-btn" data-remove-idx="${idx}" title="Bấm để bỏ tờ này" style="${BILL_STYLES[val] || ''}">💵 ${formatVnd(val)} ✕</button>`
      )
      .join('');
  }

  function formatDisplayAnswer(q) {
    if (q.type === 'clock-set') {
      const [h, m] = String(q.answer).split(':');
      return Number(m) === 0 ? `${h} giờ đúng` : `${h} giờ ${Number(m)} phút`;
    }
    if (q.type === 'money-pay') {
      return formatVnd(Number(q.answer) || 0);
    }
    return q.answer;
  }

  /* -------------------- ANSWER EVALUATION -------------------- */
  function submitAnswer(rawValue, clickedBtn = null) {
    if (!session || session.answered) return;
    const q = session.currentQuestion;
    const trimmed = String(rawValue).trim();
    if (!trimmed) return;

    session.answered = true;
    session.attempts += 1;

    const isCorrect = trimmed === String(q.answer).trim();

    // Update topic stats
    if (!state.topicStats[q.topicId]) {
      state.topicStats[q.topicId] = { attempts: 0, correct: 0 };
    }
    state.topicStats[q.topicId].attempts += 1;

    const queued = state.mistakesQueue.find((m) => m.id === q.id);
    const trackStretch = session.mode === 'practice' || session.mode === 'micro';
    const isStretch = trackStretch && DIFFICULTY_ORDER.indexOf(q.difficulty) > DIFFICULTY_ORDER.indexOf(state.selectedDifficulty);
    const isChallengeStep = Boolean(session.currentStep && session.currentStep.kind === 'challenge');
    const bouncedBack = session.lastWasWrong && isCorrect;
    const conf = state.confidence;
    conf.answered += 1;
    if (isStretch) conf.stretch += 1;
    if (session.hintUsed) conf.hintUsed += 1;
    if (session.lastWasWrong) {
      conf.afterWrong += 1;
      if (isCorrect) conf.afterWrongCorrect += 1;
    }
    session.lastWasWrong = !isCorrect;
    state.dailyLog = Learn.recordDaily(state.dailyLog, getTodayStr(), isCorrect);

    let adaptNote = '';
    if (session.mode === 'practice') {
      session.recentResults.push(isCorrect);
      const adj = Learn.adaptDifficulty(session.difficulty, session.currentDifficulty, session.recentResults);
      if (adj.change) {
        session.currentDifficulty = adj.difficulty;
        session.recentResults = [];
        adaptNote = adj.change === 'up'
          ? '⬆️ Bé làm rất tốt! Câu sau sẽ khó hơn một chút để thử sức nhé.'
          : '🤝 Mình thử câu dễ hơn một chút để vững vàng hơn nhé.';
      }
    }

    // Highlight / disable answer controls
    if (q.type === 'input') {
      els.numericAnswerInput.disabled = true;
      els.submitNumericBtn.disabled = true;
    } else if (q.type === 'clock-set') {
      els.clockControls.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      els.submitClockBtn.disabled = true;
    } else if (q.type === 'money-pay') {
      els.moneyTray.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      els.selectedBillsRow.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      els.clearBillsBtn.disabled = true;
      els.submitMoneyBtn.disabled = true;
    } else {
      els.choicesGrid.querySelectorAll('.choice-btn').forEach((btn) => {
        btn.disabled = true;
        const text = btn.querySelector('.choice-text').textContent.trim();
        if (q.type === 'order' && isCorrect) {
          btn.classList.add('correct');
        } else if (q.type === 'order' && !isCorrect) {
          btn.classList.add('wrong');
        } else if (text === String(q.answer).trim()) {
          btn.classList.add('correct');
        } else if (btn === clickedBtn && !isCorrect) {
          btn.classList.add('wrong');
        }
      });
    }

    if (isCorrect) {
      session.correctCount += 1;
      if (q.difficulty === 'expert') state.expertCorrectCount += 1;
      session.combo += 1;
      session.maxCombo = Math.max(session.maxCombo, session.combo);
      state.topicStats[q.topicId].correct += 1;

      const starBonus = (session.combo >= 3 ? 5 : 3) + (bouncedBack ? 2 : 0) + (isChallengeStep ? 5 : 0);
      session.starsEarned += starBonus;
      els.sessionStarsText.textContent = session.starsEarned;
      grantReward(starBonus, 15 + Math.min(session.combo, 5) * 3);

      // Daily Quest
      state.dailyQuestProgress += 1;
      if (state.dailyQuestProgress >= DAILY_QUEST_TARGET && !state.dailyQuestClaimed) {
        state.dailyQuestClaimed = true;
        grantReward(50, 40);
        unlockBadge('daily-hero');
        launchConfetti(90);
      }

      // Lịch ôn lại ngắt quãng: 1 - 3 - 7 ngày rồi mới được coi là vững
      if (queued) {
        const next = Learn.nextReview(queued, true, Date.now());
        if (next) {
          Object.assign(queued, next);
        } else {
          state.mistakesQueue = state.mistakesQueue.filter((m) => m.id !== q.id);
        }
      }
      if (isStretch) state.stretchCorrect += 1;

      // Combo badge
      if (session.combo >= 2) {
        els.comboBadge.textContent = `🔥 Combo x${session.combo}`;
        els.comboBadge.classList.remove('hidden');
      }

      if (session.mode === 'speed') {
        session.speedScore += 10 + Math.min(session.combo - 1, 5) * 2;
      }

      // Battle attack animation
      if (session.mode === 'battle') {
        const dmg = session.combo >= 3 ? 35 : 25;
        session.monsterHp = Math.max(0, session.monsterHp - dmg);
        Sound.playAttack();
        els.battleHeroAvatar.classList.add('attack');
        els.monsterAvatar.classList.add('hit');
        setTimeout(() => {
          els.battleHeroAvatar.classList.remove('attack');
          els.monsterAvatar.classList.remove('hit');
        }, 360);
        renderBattleArena();
      } else {
        Sound.playCorrect(session.combo);
      }

      checkAllBadges();
      saveState();
      renderTopbar();

      if (session.mode === 'speed') {
        els.feedbackBanner.className = 'feedback-banner success';
        els.feedbackTitle.textContent = `Chính xác! +${10 + Math.min(session.combo - 1, 5) * 2} điểm ⚡`;
        els.feedbackExplain.textContent = '';
        els.nextQuestionBtn.classList.add('hidden');
        autoAdvanceTimeout = setTimeout(() => {
          session.currentIndex += 1;
          loadNextQuestion();
        }, 480);
        return;
      }

      els.nextQuestionBtn.classList.remove('hidden');
      els.feedbackBanner.className = 'feedback-banner success';
      els.feedbackTitle.textContent = bouncedBack
        ? `Bật dậy rất giỏi! 💪 (+${starBonus} ⭐)`
        : session.combo >= 3
          ? `Siêu đỉnh! Combo x${session.combo} (+${starBonus} ⭐)`
          : `Chính xác! (+${starBonus} ⭐)`;
      els.feedbackExplain.textContent = q.explain;
      showFeedbackTip(adaptNote);

      if (session.mode === 'battle' && session.monsterHp <= 0) {
        els.nextQuestionBtn.textContent = 'Nhận Chiến Thắng 🏆';
      } else {
        els.nextQuestionBtn.textContent = 'Câu Tiếp Theo →';
      }
    } else {
      session.combo = 0;
      els.comboBadge.classList.add('hidden');
      Sound.playWrong();

      // Lưu câu sai để ôn lại (không trùng lặp, tối đa 25 câu) và phân loại kiểu sai
      let mistakeTip = '';
      if (session.mode !== 'speed') {
        const kind = Learn.classifyMistake(q, trimmed);
        state.mistakeTypes[kind] = (state.mistakeTypes[kind] || 0) + 1;
        mistakeTip = Learn.MISTAKE_TYPES[kind].tip;

        if (queued) {
          queued.box = 0;
          queued.due = Date.now();
        } else {
          const exists = state.mistakesQueue.some((m) => m.prompt === q.prompt && m.answer === q.answer);
          if (!exists) {
            state.mistakesQueue.unshift(Object.assign({}, q, { box: 0, due: Date.now() }));
            if (state.mistakesQueue.length > MAX_QUEUE) state.mistakesQueue.pop();
          }
        }
      }

      if (session.mode === 'battle') {
        if (!session.gentle) {
          session.heroHp = Math.max(0, session.heroHp - 20);
        }
        els.monsterAvatar.classList.add('attack');
        els.battleHeroAvatar.classList.add('hit');
        setTimeout(() => {
          els.monsterAvatar.classList.remove('attack');
          els.battleHeroAvatar.classList.remove('hit');
        }, 360);
        renderBattleArena();
      }

      saveState();

      if (session.mode === 'speed') {
        els.feedbackBanner.className = 'feedback-banner error';
        els.feedbackTitle.textContent = `Chưa đúng rồi! Đáp án đúng: ${q.answer}`;
        els.feedbackExplain.textContent = '';
        els.nextQuestionBtn.classList.add('hidden');
        autoAdvanceTimeout = setTimeout(() => {
          session.currentIndex += 1;
          loadNextQuestion();
        }, 750);
        return;
      }

      els.nextQuestionBtn.classList.remove('hidden');
      els.feedbackBanner.className = 'feedback-banner error';
      els.feedbackTitle.textContent = `${pickOne(ENCOURAGE_WRONG)} Đáp án đúng là: ${formatDisplayAnswer(q)}`;
      els.feedbackExplain.textContent = q.explain;
      showFeedbackTip([mistakeTip, adaptNote].filter(Boolean).join(' '));

      if (session.mode === 'battle' && session.heroHp <= 0) {
        els.nextQuestionBtn.textContent = 'Xem Kết Quả →';
      } else {
        els.nextQuestionBtn.textContent = 'Câu Tiếp Theo →';
      }
    }
  }

  function showFeedbackTip(text) {
    els.feedbackTip.textContent = text || '';
    els.feedbackTip.classList.toggle('hidden', !text);
  }

  function advanceQuestion() {
    if (!session) return;
    if (session.mode === 'battle') {
      if (session.monsterHp <= 0) {
        finishSession(true);
        return;
      }
      if (session.heroHp <= 0) {
        finishSession(false);
        return;
      }
    }
    session.currentIndex += 1;
    loadNextQuestion();
  }

  /* -------------------- SUMMARY MODAL -------------------- */
  function finishSession(isVictory) {
    clearSessionTimers();
    if (!session) return;

    const accuracy = session.attempts > 0 ? Math.round((session.correctCount / session.attempts) * 100) : 0;

    if (session.mode === 'battle') {
      if (isVictory) {
        const defeatedStage = session.monster.stage;
        grantReward(25, 50);
        state.battleStage = (state.battleStage % MONSTERS.length) + 1;
        unlockBadge('monster-slayer');
        if (defeatedStage === MONSTERS.length) {
          unlockBadge('battle-champion');
        }
        Sound.playVictory();
        launchConfetti(120);
        els.summaryTrophy.textContent = '🏆';
        els.summaryTitle.textContent = `Chiến Thắng ${session.monster.name}!`;
        els.summarySubtitle.textContent = `Tuyệt vời! Bé đã chinh phục ${session.monster.land} (+25 ⭐ thưởng).`;
      } else {
        els.summaryTrophy.textContent = '🛡️';
        els.summaryTitle.textContent = 'Cố Gắng Lên Nhé Chiến Binh!';
        els.summarySubtitle.textContent = 'Quái vật hơi mạnh một chút, mình luyện thêm rồi đấu lại nhé!';
      }
    } else if (session.mode === 'speed') {
      const isNewRecord = !session.gentle && session.speedScore > state.speedBestScore;
      if (isNewRecord) {
        state.speedBestScore = session.speedScore;
      }
      if (!session.gentle && session.speedScore >= 80) {
        unlockBadge('speed-flash');
      }
      Sound.playVictory();
      launchConfetti(90);
      els.summaryTrophy.textContent = isNewRecord ? '⚡' : '⏱️';
      els.summaryTitle.textContent = isNewRecord ? `Kỷ Lục Mới: ${session.speedScore} Điểm!` : `Hoàn Thành: ${session.speedScore} Điểm!`;
      els.summarySubtitle.textContent = session.gentle
        ? `Bé đã trả lời đúng ${session.correctCount} câu, không cần vội, cứ thư thả mà giỏi!`
        : `Bé trả lời đúng ${session.correctCount} câu trong 60 giây!`;
    } else if (session.mode === 'micro') {
      state.microDone += 1;
      session.starsEarned += 10;
      grantReward(10, 20);
      unlockBadge('micro-hero');
      Sound.playVictory();
      launchConfetti(80);
      els.summaryTrophy.textContent = '🌱';
      els.summaryTitle.textContent = 'Xong Buổi Học Nhỏ Rồi!';
      els.summarySubtitle.textContent = `Bé đã làm ${session.attempts} câu và đúng ${session.correctCount} câu (+10 ⭐ thưởng chuyên cần). Mỗi ngày một bước nhỏ là bé đang giỏi lên rồi!`;
    } else if (session.mode === 'tower') {
      session.starsEarned += 30;
      grantReward(30, 60);
      unlockBadge('tower-conqueror');
      Sound.playVictory();
      launchConfetti(110);
      els.summaryTrophy.textContent = '🗼';
      els.summaryTitle.textContent = 'Chinh Phục Thành Công 10 Tầng!';
      els.summarySubtitle.textContent = `Bé đã vượt qua ${session.attempts} câu hỏi nhiều chủ đề và nhận thêm 30 ⭐!`;
    } else if (session.mode === 'treasure') {
      const today = getTodayStr();
      const firstToday = state.dailyChallengeDate !== today || !state.dailyChallengeDone;
      if (firstToday) {
        state.dailyChallengeDate = today;
        state.dailyChallengeDone = true;
        session.starsEarned += 30;
        grantReward(30, 30);
      }
      Sound.playVictory();
      launchConfetti(100);
      els.summaryTrophy.textContent = '🏴‍☠️';
      els.summaryTitle.textContent = firstToday ? 'Mở Rương Kho Báu Thành Công!' : 'Hoàn Thành Thử Thách Kho Báu!';
      els.summarySubtitle.textContent = firstToday
        ? `Bé đã giải trọn 3 thử thách đặc biệt hôm nay và nhận +30 ⭐ kho báu!`
        : `Bé đã luyện lại 3 thử thách đặc biệt hôm nay (${session.correctCount}/${session.attempts} câu đúng)!`;
    } else {
      if (accuracy >= 70) {
        Sound.playVictory();
        launchConfetti(90);
      }
      els.summaryTrophy.textContent = accuracy >= 80 ? '🏆' : accuracy >= 50 ? '🌟' : '💪';
      els.summaryTitle.textContent = accuracy >= 80 ? 'Hoàn Thành Xuất Sắc!' : 'Làm Tốt Lắm Bé Ơi!';
      els.summarySubtitle.textContent =
        session.mode === 'mistakes'
          ? 'Bé đã ôn lại những câu từng làm nhầm rất chăm chỉ!'
          : 'Mỗi ngày luyện tập một chút sẽ giúp bé siêu giỏi Toán!';
    }

    checkAllBadges();
    saveState();
    renderTopbar();

    els.summaryAccuracy.textContent = `${accuracy}%`;
    els.summaryCorrect.textContent = `${session.correctCount} / ${session.attempts}`;
    els.summaryStars.textContent = `+${session.starsEarned} ⭐`;

    if (session.newBadges.length > 0) {
      const names = session.newBadges
        .map((id) => {
          const b = BADGES.find((item) => item.id === id);
          return b ? `${b.emoji} ${b.name}` : id;
        })
        .join('  •  ');
      els.newBadgesEarned.textContent = `🎁 Huy hiệu mới mở khóa: ${names}`;
      els.newBadgesEarned.classList.remove('hidden');
    } else {
      els.newBadgesEarned.classList.add('hidden');
    }

    if (['practice', 'mistakes', 'tower', 'micro', 'treasure'].includes(session.mode) || (session.mode === 'speed' && session.gentle)) {
      els.sessionProgressFill.style.width = '100%';
    }

    els.summaryModal.classList.remove('hidden');
  }

  /* -------------------- PARENT DASHBOARD -------------------- */
  function meterRow(label, value) {
    const hasValue = value !== null && value !== undefined;
    return `
      <div class="pr-meter">
        <div class="pr-meter-head"><span>${label}</span><strong>${hasValue ? `${value}%` : 'Chưa đủ dữ liệu'}</strong></div>
        <div class="pr-meter-track"><div class="pr-meter-fill" style="width:${hasValue ? value : 0}%"></div></div>
      </div>`;
  }

  function topicStatusLabel(stat) {
    if (!stat || stat.attempts === 0) return { text: 'Chưa học', cls: 'new' };
    const pct = Math.round((stat.correct / stat.attempts) * 100);
    if (stat.attempts >= 5 && pct >= 80) return { text: `Vững (${pct}%)`, cls: 'strong' };
    if (stat.attempts >= 3 && pct < 70) return { text: `Cần luyện (${pct}%)`, cls: 'weak' };
    return { text: `Đang tiến bộ (${pct}%)`, cls: 'mid' };
  }

  function renderParentReport() {
    const week = Learn.lastNDays(state.dailyLog, 7);
    const weekAnswered = week.reduce((sum, d) => sum + d.answered, 0);
    const weekCorrect = week.reduce((sum, d) => sum + d.correct, 0);
    const activeDays = week.filter((d) => d.answered > 0).length;
    const weekAccuracy = weekAnswered > 0 ? Math.round((weekCorrect / weekAnswered) * 100) : 0;
    const maxAnswered = Math.max(1, ...week.map((d) => d.answered));

    const bars = week
      .map((d) => {
        const height = Math.round((d.answered / maxAnswered) * 100);
        return `<div class="pr-bar-col" title="${d.date}: ${d.correct}/${d.answered} câu đúng">
          <small>${d.answered}</small>
          <div class="pr-bar" style="height:${Math.max(height, d.answered > 0 ? 8 : 2)}%"></div>
          <span>${d.date.slice(8)}/${d.date.slice(5, 7)}</span>
        </div>`;
      })
      .join('');

    const report = Learn.confidenceReport(state.confidence);
    const weak = Learn.rankWeakTopics(state.topicStats, TOPICS);
    const dueCount = Learn.countDue(state.mistakesQueue, Date.now());

    const topicRows = TOPICS.map((t) => {
      const status = topicStatusLabel(state.topicStats[t.id]);
      return `<div class="pr-topic-row"><span>${t.icon} ${t.name}</span><span class="pr-chip ${status.cls}">${status.text}</span></div>`;
    }).join('');

    const mistakeEntries = Object.entries(state.mistakeTypes)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1]);
    const topMistake = mistakeEntries.length ? mistakeEntries[0][0] : null;
    const mistakeRows = mistakeEntries.length
      ? mistakeEntries
          .slice(0, 4)
          .map(([kind, count]) => `<div class="pr-topic-row"><span>${(Learn.MISTAKE_TYPES[kind] || Learn.MISTAKE_TYPES.other).name}</span><strong>${count} lần</strong></div>`)
          .join('')
      : '<p class="pr-empty">Chưa ghi nhận lỗi sai nào. Rất tốt!</p>';

    const tips = Learn.parentWeeklyTips({
      weakNames: weak.map((row) => row.topic.name),
      dueCount,
      activeDays,
      topMistake,
      confidence: report
    });

    els.parentReport.innerHTML = `
      <div class="pr-summary">
        <div><strong>${weekAnswered}</strong><span>câu trong 7 ngày</span></div>
        <div><strong>${weekAccuracy}%</strong><span>đúng</span></div>
        <div><strong>${activeDays}/7</strong><span>ngày có học</span></div>
        <div><strong>${dueCount}</strong><span>câu đến hạn ôn lại</span></div>
      </div>

      <h3>Học sinh: ${escapeHtml(state.playerName)}</h3>
      <div class="pr-bars">${bars}</div>

      <h3>Tự tin toán học: ${report.ready ? `${report.overall}/100 · ${Learn.confidenceLabel(report.overall)}` : 'Chưa đủ dữ liệu'}</h3>
      ${meterRow('Dám thử câu khó hơn mức đã chọn', report.courage)}
      ${meterRow('Bật dậy đúng sau khi làm sai', report.resilience)}
      ${meterRow('Tự làm không cần gợi ý', report.independence)}

      <h3>Kỹ năng theo chủ đề</h3>
      ${topicRows}

      <h3>Kiểu lỗi hay gặp</h3>
      ${mistakeRows}

      <h3>3 việc cho phụ huynh tuần này</h3>
      <ol class="pr-tips">${tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}</ol>
    `;
  }

  function openParentModal() {
    Sound.playClick();
    renderParentReport();
    els.parentModal.classList.remove('hidden');
  }

  function exportProgress() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `toan-lop-2-tien-do-${getTodayStr()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function importProgress(file) {
    if (!file) return;
    file.text().then((text) => {
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (_) {
        window.alert('Tệp tiến độ không hợp lệ.');
        return;
      }
      if (!parsed || typeof parsed !== 'object' || typeof parsed.topicStats !== 'object') {
        window.alert('Tệp này không phải tệp tiến độ của Thế Giới Toán.');
        return;
      }
      if (!window.confirm('Tiến độ hiện tại sẽ được thay bằng tiến độ trong tệp. Bạn chắc chứ?')) return;
      state = normalizeState(parsed);
      Sound.setEnabled(state.soundEnabled);
      applyTheme();
      saveState();
      renderHome();
      renderParentReport();
    });
  }

  function speakQuestion() {
    if (!session || !session.currentQuestion || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(session.currentQuestion.prompt);
    utterance.lang = 'vi-VN';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  /* -------------------- PROFILE MODAL -------------------- */
  function openProfileModal() {
    Sound.playClick();
    els.studentNameInput.value = state.playerName;
    const ownedHeroes = SHOP_HEROES.filter((h) => state.unlockedHeroes.includes(h.id));
    els.heroSelector.innerHTML = ownedHeroes
      .map(
        (h) =>
          `<button type="button" class="hero-option ${h.id === state.heroAvatar ? 'active' : ''}" data-hero="${h.id}">${h.id} ${h.name}</button>`
      )
      .join('');

    els.topicStatsList.innerHTML = TOPICS.map((t) => {
      const st = state.topicStats[t.id] || { attempts: 0, correct: 0 };
      const pct = st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : 0;
      return `
        <div class="stat-row-item">
          <span>${t.icon} ${t.name}</span>
          <span style="text-align:right;color:${pct >= 70 ? '#16a34a' : '#475569'};">
            ${st.correct}/${st.attempts} (${pct}%)
          </span>
        </div>
      `;
    }).join('');

    els.profileModal.classList.remove('hidden');
  }

  /* -------------------- SHOP MODAL (CỬA HÀNG ĐỔI SAO) -------------------- */
  function renderShopModal() {
    els.shopStarsBalance.textContent = state.totalStars;

    els.shopHeroesGrid.innerHTML = SHOP_HEROES.map((hero) => {
      const owned = state.unlockedHeroes.includes(hero.id);
      const active = state.heroAvatar === hero.id;
      const statusText = active ? '✅ Đang đồng hành' : owned ? 'Đã sở hữu · Chọn' : `⭐ ${hero.price} sao`;
      return `
        <button type="button" class="shop-item ${active ? 'active' : ''}" data-shop-hero="${hero.id}">
          <span class="shop-item-emoji">${hero.id}</span>
          <span class="shop-item-info">
            <strong>${hero.name}</strong>
            <small>${statusText}</small>
          </span>
        </button>
      `;
    }).join('');

    els.shopThemesGrid.innerHTML = SHOP_THEMES.map((theme) => {
      const owned = state.unlockedThemes.includes(theme.id);
      const active = state.activeTheme === theme.id;
      const statusText = active ? '✅ Đang dùng' : owned ? 'Đã sở hữu · Áp dụng' : `⭐ ${theme.price} sao`;
      return `
        <button type="button" class="shop-item ${active ? 'active' : ''}" data-shop-theme="${theme.id}">
          <span class="shop-item-emoji">${theme.icon}</span>
          <span class="shop-item-info">
            <strong>${theme.name}</strong>
            <small>${statusText}</small>
          </span>
        </button>
      `;
    }).join('');
  }

  function openShopModal() {
    Sound.playClick();
    renderShopModal();
    els.shopModal.classList.remove('hidden');
  }

  function buyOrSelectHero(heroId) {
    const hero = SHOP_HEROES.find((h) => h.id === heroId);
    if (!hero) return;
    if (!state.unlockedHeroes.includes(heroId)) {
      if (state.totalStars < hero.price) {
        Sound.playWrong();
        window.alert(`Bé cần thêm ${hero.price - state.totalStars} ⭐ nữa để mở khóa ${hero.name}!`);
        return;
      }
      state.totalStars -= hero.price;
      state.unlockedHeroes.push(heroId);
      unlockBadge('shop-collector');
      Sound.playVictory();
      launchConfetti(60);
    } else {
      Sound.playClick();
    }
    state.heroAvatar = heroId;
    checkAllBadges();
    saveState();
    renderTopbar();
    renderHome();
    renderShopModal();
  }

  function buyOrSelectTheme(themeId) {
    const theme = SHOP_THEMES.find((t) => t.id === themeId);
    if (!theme) return;
    if (!state.unlockedThemes.includes(themeId)) {
      if (state.totalStars < theme.price) {
        Sound.playWrong();
        window.alert(`Bé cần thêm ${theme.price - state.totalStars} ⭐ nữa để mở khóa "${theme.name}"!`);
        return;
      }
      state.totalStars -= theme.price;
      state.unlockedThemes.push(themeId);
      unlockBadge('shop-collector');
      Sound.playVictory();
      launchConfetti(60);
    } else {
      Sound.playClick();
    }
    state.activeTheme = themeId;
    applyTheme();
    checkAllBadges();
    saveState();
    renderTopbar();
    renderHome();
    renderShopModal();
  }

  /* -------------------- SCRATCHPAD (Bảng nháp vẽ tay) -------------------- */
  const pad = {
    canvas: els.scratchpadCanvas,
    ctx: els.scratchpadCanvas.getContext('2d'),
    drawing: false,
    color: '#1e293b',
    eraser: false,
    lastX: 0,
    lastY: 0
  };

  function resizeScratchpad() {
    if (els.scratchpadPanel.classList.contains('hidden')) return;
    const rect = pad.canvas.getBoundingClientRect();
    if (rect.width === 0) return;

    // Lưu lại nét vẽ cũ trước khi resize
    let prevData = null;
    if (pad.canvas.width > 0 && pad.canvas.height > 0) {
      try {
        prevData = pad.ctx.getImageData(0, 0, pad.canvas.width, pad.canvas.height);
      } catch (_) {}
    }

    const dpr = window.devicePixelRatio || 1;
    pad.canvas.width = Math.round(rect.width * dpr);
    pad.canvas.height = Math.round(360 * dpr);
    pad.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pad.ctx.lineCap = 'round';
    pad.ctx.lineJoin = 'round';

    if (prevData) {
      try {
        pad.ctx.putImageData(prevData, 0, 0);
      } catch (_) {}
    }
  }

  function getPadCoords(e) {
    const rect = pad.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  pad.canvas.addEventListener('pointerdown', (e) => {
    pad.drawing = true;
    pad.canvas.setPointerCapture(e.pointerId);
    const pt = getPadCoords(e);
    pad.lastX = pt.x;
    pad.lastY = pt.y;
  });

  pad.canvas.addEventListener('pointermove', (e) => {
    if (!pad.drawing) return;
    const pt = getPadCoords(e);
    pad.ctx.beginPath();
    pad.ctx.moveTo(pad.lastX, pad.lastY);
    pad.ctx.lineTo(pt.x, pt.y);
    if (pad.eraser) {
      pad.ctx.globalCompositeOperation = 'destination-out';
      pad.ctx.lineWidth = 18;
    } else {
      pad.ctx.globalCompositeOperation = 'source-over';
      pad.ctx.strokeStyle = pad.color;
      pad.ctx.lineWidth = 3.5;
    }
    pad.ctx.stroke();
    pad.lastX = pt.x;
    pad.lastY = pt.y;
  });

  function stopDrawing() {
    pad.drawing = false;
  }
  pad.canvas.addEventListener('pointerup', stopDrawing);
  pad.canvas.addEventListener('pointercancel', stopDrawing);

  document.querySelectorAll('.color-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      pad.eraser = false;
      pad.color = dot.dataset.color;
      els.eraserBtn.classList.remove('active');
      document.querySelectorAll('.color-dot').forEach((d) => d.classList.remove('active'));
      dot.classList.add('active');
    });
  });

  els.eraserBtn.addEventListener('click', () => {
    pad.eraser = !pad.eraser;
    els.eraserBtn.classList.toggle('active', pad.eraser);
  });

  els.clearPadBtn.addEventListener('click', () => {
    pad.ctx.clearRect(0, 0, pad.canvas.width, pad.canvas.height);
  });

  els.toggleScratchpadBtn.addEventListener('click', () => {
    Sound.playClick();
    const isHidden = els.scratchpadPanel.classList.toggle('hidden');
    els.workspaceGrid.classList.toggle('with-pad', !isHidden);
    els.toggleScratchpadBtn.classList.toggle('active', !isHidden);
    if (!isHidden) {
      setTimeout(resizeScratchpad, 20);
    }
  });

  window.addEventListener('resize', resizeScratchpad);

  /* -------------------- CONFETTI ANIMATION -------------------- */
  let confettiParticles = [];
  let confettiAnimId = null;

  function launchConfetti(count = 80) {
    const canvas = els.confettiCanvas;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#3b82f6', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6', '#ef4444'];
    for (let i = 0; i < count; i++) {
      confettiParticles.push({
        x: Math.random() * canvas.width,
        y: -15 - Math.random() * 120,
        w: 7 + Math.random() * 6,
        h: 10 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 4,
        vy: 3 + Math.random() * 4.5,
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 8,
        color: colors[i % colors.length]
      });
    }

    if (confettiAnimId) return;

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      confettiParticles = confettiParticles.filter((p) => p.y < canvas.height + 30);
      for (const p of confettiParticles) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (confettiParticles.length > 0) {
        confettiAnimId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiAnimId = null;
      }
    }
    confettiAnimId = requestAnimationFrame(tick);
  }

  /* -------------------- EVENT LISTENERS -------------------- */
  els.homeLogoBtn.addEventListener('click', () => {
    Sound.playClick();
    showView('home');
  });

  els.exitPlayBtn.addEventListener('click', () => {
    Sound.playClick();
    showView('home');
  });

  els.soundToggleBtn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    Sound.setEnabled(state.soundEnabled);
    saveState();
    renderTopbar();
    if (state.soundEnabled) Sound.playClick();
  });

  els.quickAdventureBtn.addEventListener('click', () => startSession({ mode: 'battle' }));
  els.startTreasureBtn.addEventListener('click', () => startSession({ mode: 'treasure' }));
  els.startBattleCard.addEventListener('click', () => startSession({ mode: 'battle' }));
  els.startSpeedCard.addEventListener('click', () => startSession({ mode: 'speed' }));
  els.startTowerCard.addEventListener('click', () => startSession({ mode: 'tower' }));

  const practiceCard = document.querySelector('.mode-practice');
  if (practiceCard) {
    practiceCard.style.cursor = 'pointer';
    practiceCard.addEventListener('click', () => {
      Sound.playClick();
      els.topicsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  els.reviewMistakesBtn.addEventListener('click', () => {
    if (state.mistakesQueue.length > 0) {
      startSession({ mode: 'mistakes' });
    }
  });

  // Difficulty selector
  document.querySelectorAll('.diff-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      Sound.playClick();
      state.selectedDifficulty = btn.dataset.diff;
      saveState();
      renderHome();
    });
  });

  // Topic cards click (event delegation)
  els.topicsGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.topic-card');
    if (!card) return;
    startSession({ mode: 'practice', topicId: card.dataset.topicId });
  });

  // Choices click
  els.choicesGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.choice-btn');
    if (!btn || btn.disabled) return;
    const text = btn.querySelector('.choice-text').textContent;
    if (session && session.currentQuestion?.type === 'order') {
      session.orderSelection.push(text.trim());
      btn.classList.add('selected');
      btn.querySelector('.choice-letter').textContent = session.orderSelection.length;
      btn.disabled = true;
      if (session.orderSelection.length === session.currentQuestion.choices.length) {
        submitAnswer(session.orderSelection.join(','), btn);
      }
      return;
    }
    submitAnswer(text, btn);
  });

  // Numeric input & virtual keypad
  els.submitNumericBtn.addEventListener('click', () => {
    submitAnswer(els.numericAnswerInput.value);
  });

  els.numericAnswerInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (session && session.answered && !els.nextQuestionBtn.classList.contains('hidden')) {
        advanceQuestion();
      } else {
        submitAnswer(els.numericAnswerInput.value);
      }
    }
  });

  els.virtualKeypad.addEventListener('click', (e) => {
    const keyBtn = e.target.closest('.key-btn');
    if (!keyBtn || els.numericAnswerInput.disabled) return;
    Sound.playClick();
    const key = keyBtn.dataset.key;
    if (key === 'BACK') {
      els.numericAnswerInput.value = els.numericAnswerInput.value.slice(0, -1);
    } else if (key === 'CLEAR') {
      els.numericAnswerInput.value = '';
    } else if (els.numericAnswerInput.value.length < 6) {
      els.numericAnswerInput.value += key;
    }
    els.numericAnswerInput.focus();
  });

  // Interactive Clock controls
  els.clockControls.addEventListener('click', (e) => {
    const btn = e.target.closest('.clock-ctrl-btn');
    if (!btn || btn.disabled || !session || session.answered) return;
    Sound.playClick();
    shiftInteractiveClock(Number(btn.dataset.delta) || 0);
  });

  els.submitClockBtn.addEventListener('click', () => {
    if (!session || session.answered) return;
    const { hour, minute } = session.clockTime;
    submitAnswer(`${hour}:${String(minute).padStart(2, '0')}`);
  });

  // Interactive Money tray & wallet
  els.moneyTray.addEventListener('click', (e) => {
    const btn = e.target.closest('.money-bill-btn');
    if (!btn || btn.disabled || !session || session.answered) return;
    if (session.selectedBills.length >= 12) return;
    Sound.playClick();
    session.selectedBills.push(Number(btn.dataset.bill));
    renderMoneyWallet();
  });

  els.selectedBillsRow.addEventListener('click', (e) => {
    const btn = e.target.closest('.money-bill-btn');
    if (!btn || btn.disabled || !session || session.answered) return;
    Sound.playClick();
    const idx = Number(btn.dataset.removeIdx);
    if (Number.isInteger(idx) && idx >= 0 && idx < session.selectedBills.length) {
      session.selectedBills.splice(idx, 1);
      renderMoneyWallet();
    }
  });

  els.clearBillsBtn.addEventListener('click', () => {
    if (!session || session.answered) return;
    Sound.playClick();
    session.selectedBills = [];
    renderMoneyWallet();
  });

  els.submitMoneyBtn.addEventListener('click', () => {
    if (!session || session.answered) return;
    const total = session.selectedBills.reduce((s, v) => s + v, 0);
    if (total <= 0) return;
    submitAnswer(String(total));
  });

  els.nextQuestionBtn.addEventListener('click', () => {
    Sound.playClick();
    advanceQuestion();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    if (!els.playView.classList.contains('active')) return;
    if (!els.summaryModal.classList.contains('hidden') || !els.profileModal.classList.contains('hidden') || !els.parentModal.classList.contains('hidden') || !els.shopModal.classList.contains('hidden')) return;
    if (session && session.answered && !els.nextQuestionBtn.classList.contains('hidden')) {
      e.preventDefault();
      Sound.playClick();
      advanceQuestion();
    }
  });

  els.hintBtn.addEventListener('click', () => {
    Sound.playClick();
    const nowHidden = els.hintBox.classList.toggle('hidden');
    if (!nowHidden && session && !session.answered) session.hintUsed = true;
  });

  els.speakBtn.addEventListener('click', speakQuestion);
  if (!('speechSynthesis' in window)) els.speakBtn.classList.add('hidden');

  els.startMicroCard.addEventListener('click', () => startSession({ mode: 'micro' }));

  els.gentleToggleBtn.addEventListener('click', () => {
    Sound.playClick();
    state.gentleMode = !state.gentleMode;
    saveState();
    renderCoach();
  });

  els.openParentFromHomeBtn.addEventListener('click', openParentModal);
  els.parentBtn.addEventListener('click', openParentModal);
  els.closeParentBtn.addEventListener('click', () => {
    els.parentModal.classList.add('hidden');
  });
  els.exportProgressBtn.addEventListener('click', exportProgress);
  els.importProgressInput.addEventListener('change', (e) => {
    importProgress(e.target.files && e.target.files[0]);
    e.target.value = '';
  });

  // Summary modal actions
  els.playAgainBtn.addEventListener('click', () => {
    if (!session) return;
    if (session.mode === 'mistakes' && state.mistakesQueue.length === 0) {
      els.summaryModal.classList.add('hidden');
      showView('home');
      return;
    }
    startSession({ mode: session.mode, topicId: session.topicId });
  });

  els.backHomeFromSummaryBtn.addEventListener('click', () => {
    Sound.playClick();
    els.summaryModal.classList.add('hidden');
    showView('home');
  });

  // Shop modal actions
  els.shopBtn.addEventListener('click', openShopModal);
  els.closeShopBtn.addEventListener('click', () => {
    els.shopModal.classList.add('hidden');
  });
  els.shopHeroesGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-shop-hero]');
    if (btn) buyOrSelectHero(btn.dataset.shopHero);
  });
  els.shopThemesGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-shop-theme]');
    if (btn) buyOrSelectTheme(btn.dataset.shopTheme);
  });

  // Profile modal actions
  els.profileBtn.addEventListener('click', openProfileModal);
  els.closeProfileBtn.addEventListener('click', () => {
    els.profileModal.classList.add('hidden');
  });

  els.saveNameBtn.addEventListener('click', () => {
    const name = els.studentNameInput.value.trim();
    if (name) {
      Sound.playClick();
      state.playerName = name;
      saveState();
      renderTopbar();
    }
  });

  els.heroSelector.addEventListener('click', (e) => {
    const opt = e.target.closest('.hero-option');
    if (!opt) return;
    Sound.playClick();
    state.heroAvatar = opt.dataset.hero;
    saveState();
    document.querySelectorAll('.hero-option').forEach((b) => b.classList.remove('active'));
    opt.classList.add('active');
    renderTopbar();
  });

  els.resetProgressBtn.addEventListener('click', () => {
    if (window.confirm('Bé có chắc muốn đặt lại toàn bộ điểm sao, cấp độ và huy hiệu về ban đầu không?')) {
      state = createDefaultState();
      saveState();
      els.profileModal.classList.add('hidden');
      showView('home');
    }
  });

  // Initialize home screen
  renderHome();

  if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();

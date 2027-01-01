'use strict';

(() => {
  const DATA_URL = './rus_tili_85_test_qiyin.json';
  const STORAGE_KEY = 'rus_tili_85_progress_v1';
  const THEME_KEY = 'rus_tili_theme';
  const OPTION_LABELS = ['A', 'B', 'C', 'D'];
  const SECONDS_PER_EXAM_QUESTION = 60;

  // =========================================================================
  // Application State
  // =========================================================================
  const state = {
    quizData: null,
    progress: loadProgress(),
    selectedExamCount: 25,
    session: null,
    timerInterval: null,
    navPanelOpen: false,
    reviewFilter: 'all',
    allReviewsExpanded: false,
    modalConfirmCallback: null,
  };

  // =========================================================================
  // DOM Elements
  // =========================================================================
  const els = {
    // Topbar
    brandBtn: document.getElementById('brandBtn'),
    homeNavBtn: document.getElementById('homeNavBtn'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),

    // Views
    loadingView: document.getElementById('loadingView'),
    errorView: document.getElementById('errorView'),
    errorMessage: document.getElementById('errorMessage'),
    retryFetchBtn: document.getElementById('retryFetchBtn'),
    manualJsonInput: document.getElementById('manualJsonInput'),
    dashboardView: document.getElementById('dashboardView'),
    quizView: document.getElementById('quizView'),
    resultsView: document.getElementById('resultsView'),

    // Dashboard stats & controls
    heroSubtitle: document.getElementById('heroSubtitle'),
    masteryFraction: document.getElementById('masteryFraction'),
    overallProgressBar: document.getElementById('overallProgressBar'),
    overallProgressBarWrap: document.getElementById('overallProgressBarWrap'),
    masteryHint: document.getElementById('masteryHint'),
    resetProgressBtn: document.getElementById('resetProgressBtn'),
    statTotal: document.getElementById('statTotal'),
    statSolved: document.getElementById('statSolved'),
    statAccuracy: document.getElementById('statAccuracy'),
    statMistakes: document.getElementById('statMistakes'),

    shufflePracticeQuestions: document.getElementById('shufflePracticeQuestions'),
    startAllPracticeBtn: document.getElementById('startAllPracticeBtn'),
    examCountGroup: document.getElementById('examCountGroup'),
    examConfigMeta: document.getElementById('examConfigMeta'),
    startExamBtn: document.getElementById('startExamBtn'),
    mistakesStatusBox: document.getElementById('mistakesStatusBox'),
    mistakesCountPill: document.getElementById('mistakesCountPill'),
    mistakesNote: document.getElementById('mistakesNote'),
    startMistakesBtn: document.getElementById('startMistakesBtn'),
    sectionsGrid: document.getElementById('sectionsGrid'),
    historyBlock: document.getElementById('historyBlock'),
    historyList: document.getElementById('historyList'),

    // Quiz view
    quizModeBadge: document.getElementById('quizModeBadge'),
    quizSessionTitle: document.getElementById('quizSessionTitle'),
    examTimerBadge: document.getElementById('examTimerBadge'),
    examTimerText: document.getElementById('examTimerText'),
    liveScoreWrap: document.getElementById('liveScoreWrap'),
    liveCorrectCount: document.getElementById('liveCorrectCount'),
    liveWrongCount: document.getElementById('liveWrongCount'),
    finishEarlyBtn: document.getElementById('finishEarlyBtn'),
    quizProgressLabel: document.getElementById('quizProgressLabel'),
    quizAnsweredLabel: document.getElementById('quizAnsweredLabel'),
    quizProgressBar: document.getElementById('quizProgressBar'),
    quizProgressBarWrap: document.getElementById('quizProgressBarWrap'),

    toggleNavPanelBtn: document.getElementById('toggleNavPanelBtn'),
    navRangeBadge: document.getElementById('navRangeBadge'),
    navChevron: document.getElementById('navChevron'),
    navPanelBody: document.getElementById('navPanelBody'),
    navLegend: document.getElementById('navLegend'),
    questionNavGrid: document.getElementById('questionNavGrid'),

    questionCard: document.getElementById('questionCard'),
    questionOrderBadge: document.getElementById('questionOrderBadge'),
    questionOriginalId: document.getElementById('questionOriginalId'),
    questionSectionPill: document.getElementById('questionSectionPill'),
    questionText: document.getElementById('questionText'),

    preTranslationWrap: document.getElementById('preTranslationWrap'),
    toggleTranslationBtn: document.getElementById('toggleTranslationBtn'),
    toggleTranslationText: document.getElementById('toggleTranslationText'),
    preTranslationBox: document.getElementById('preTranslationBox'),
    preTranslationContent: document.getElementById('preTranslationContent'),

    optionsList: document.getElementById('optionsList'),

    explanationPanel: document.getElementById('explanationPanel'),
    explanationStatusIcon: document.getElementById('explanationStatusIcon'),
    explanationStatusTitle: document.getElementById('explanationStatusTitle'),
    mistakeClearedBadge: document.getElementById('mistakeClearedBadge'),
    expSectionName: document.getElementById('expSectionName'),
    expOriginalTopic: document.getElementById('expOriginalTopic'),
    expTranslationText: document.getElementById('expTranslationText'),
    expExplanationText: document.getElementById('expExplanationText'),

    prevQuestionBtn: document.getElementById('prevQuestionBtn'),
    nextQuestionBtn: document.getElementById('nextQuestionBtn'),
    nextBtnText: document.getElementById('nextBtnText'),

    // Results view
    scoreRingFill: document.getElementById('scoreRingFill'),
    resultPercentText: document.getElementById('resultPercentText'),
    resultModeBadge: document.getElementById('resultModeBadge'),
    resultVerdict: document.getElementById('resultVerdict'),
    resultSubtext: document.getElementById('resultSubtext'),
    resCorrect: document.getElementById('resCorrect'),
    resWrong: document.getElementById('resWrong'),
    resSkippedWrap: document.getElementById('resSkippedWrap'),
    resSkipped: document.getElementById('resSkipped'),
    resTimeWrap: document.getElementById('resTimeWrap'),
    resTime: document.getElementById('resTime'),
    resultRetryWrongBtn: document.getElementById('resultRetryWrongBtn'),
    resultRestartBtn: document.getElementById('resultRestartBtn'),
    resultHomeBtn: document.getElementById('resultHomeBtn'),

    reviewFilterGroup: document.getElementById('reviewFilterGroup'),
    toggleAllReviewBtn: document.getElementById('toggleAllReviewBtn'),
    reviewList: document.getElementById('reviewList'),

    // Modal & Toast
    confirmModal: document.getElementById('confirmModal'),
    modalTitle: document.getElementById('modalTitle'),
    modalBody: document.getElementById('modalBody'),
    modalCancelBtn: document.getElementById('modalCancelBtn'),
    modalConfirmBtn: document.getElementById('modalConfirmBtn'),
    toastContainer: document.getElementById('toastContainer'),
  };

  // =========================================================================
  // Utilities
  // =========================================================================
  function defaultProgress() {
    return {
      questions: {}, // { [id]: { lastCorrect: boolean, attempts: number, correctAttempts: number } }
      mistakes: [],  // array of unique question IDs currently wrong
      examHistory: [],
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      return {
        questions: parsed && typeof parsed.questions === 'object' && parsed.questions !== null ? parsed.questions : {},
        mistakes: Array.isArray(parsed && parsed.mistakes) ? parsed.mistakes : [],
        examHistory: Array.isArray(parsed && parsed.examHistory) ? parsed.examHistory : [],
      };
    } catch {
      return defaultProgress();
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
    } catch {
      // Ignore quota errors cleanly
    }
  }

  function shuffleArray(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function formatTime(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function formatDateUz(isoStr) {
    try {
      const d = new Date(isoStr);
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      return `${day}.${month}.${year} • ${hh}:${mm}`;
    } catch {
      return '';
    }
  }

  function showToast(message, type = 'default') {
    const toast = document.createElement('div');
    toast.className = `toast${type === 'success' ? ' toast-success' : ''}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 200ms ease';
      setTimeout(() => toast.remove(), 220);
    }, 2400);
  }

  function showView(viewName) {
    els.loadingView.classList.toggle('hidden', viewName !== 'loading');
    els.errorView.classList.toggle('hidden', viewName !== 'error');
    els.dashboardView.classList.toggle('hidden', viewName !== 'dashboard');
    els.quizView.classList.toggle('hidden', viewName !== 'quiz');
    els.resultsView.classList.toggle('hidden', viewName !== 'results');
    els.homeNavBtn.classList.toggle('hidden', viewName === 'dashboard' || viewName === 'loading' || viewName === 'error');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // =========================================================================
  // Theme Handling
  // =========================================================================
  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
  }

  // =========================================================================
  // Modal Dialog
  // =========================================================================
  function openModal({ title, body, confirmText = 'Tasdiqlash', danger = false, onConfirm }) {
    els.modalTitle.textContent = title;
    els.modalBody.textContent = body;
    els.modalConfirmBtn.textContent = confirmText;
    els.modalConfirmBtn.className = `btn ${danger ? 'btn-danger' : 'btn-primary'}`;
    state.modalConfirmCallback = onConfirm;
    els.confirmModal.classList.remove('hidden');
    els.modalConfirmBtn.focus();
  }

  function closeModal() {
    els.confirmModal.classList.add('hidden');
    state.modalConfirmCallback = null;
  }

  // =========================================================================
  // Data Fetching (Dynamic JSON Load)
  // =========================================================================
  function validateQuizData(data) {
    if (!data || !Array.isArray(data.questions) || !Array.isArray(data.sections) || data.questions.length === 0) {
      throw new Error('JSON fayl tuzilmasi noto‘g‘ri yoki savollar topilmadi.');
    }
    return data;
  }

  async function loadQuizData() {
    showView('loading');
    try {
      const response = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`HTTP xatolik: ${response.status}`);
      }
      const data = validateQuizData(await response.json());
      initializeAppWithData(data);
    } catch (err) {
      console.error('JSON yuklashda xatolik:', err);
      const isFileProtocol = window.location.protocol === 'file:';
      els.errorMessage.textContent = isFileProtocol
        ? 'Fayl to‘g‘ridan-to‘g‘ri (file://) ochilgani sababli brauzer rus_tili_85_test_qiyin.json faylini yuklashga ruxsat bermadi. GitHub Pages, Netlify yoki lokal server orqali oching — yoki quyidan JSON faylni qo‘lda tanlang.'
        : `rus_tili_85_test_qiyin.json faylini yuklab bo‘lmadi (${err.message}). Fayl loyiha papkasida ekanligini tekshiring yoki qo‘lda tanlang.`;
      showView('error');
    }
  }

  function handleManualJsonUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = validateQuizData(JSON.parse(String(reader.result)));
        initializeAppWithData(parsed);
        showToast('JSON fayl muvaffaqiyatli yuklandi!', 'success');
      } catch (err) {
        showToast(`Noto‘g‘ri JSON fayl: ${err.message}`);
      }
    };
    reader.readAsText(file, 'utf-8');
    event.target.value = '';
  }

  function initializeAppWithData(data) {
    state.quizData = data;
    // Prune any stale mistake IDs that don't exist in loaded JSON
    const validIds = new Set(data.questions.map((q) => q.id));
    state.progress.mistakes = state.progress.mistakes.filter((id) => validIds.has(id));
    saveProgress();

    renderDashboard();
    showView('dashboard');
  }

  // =========================================================================
  // Progress Recording
  // =========================================================================
  function recordAnswerOutcome(questionId, isCorrect) {
    const key = String(questionId);
    const existing = state.progress.questions[key] || {
      lastCorrect: false,
      attempts: 0,
      correctAttempts: 0,
    };

    existing.attempts += 1;
    if (isCorrect) {
      existing.correctAttempts += 1;
    }
    existing.lastCorrect = isCorrect;
    state.progress.questions[key] = existing;

    let removedFromMistakes = false;
    const idx = state.progress.mistakes.indexOf(questionId);
    if (isCorrect) {
      if (idx !== -1) {
        state.progress.mistakes.splice(idx, 1);
        removedFromMistakes = true;
      }
    } else if (idx === -1) {
      state.progress.mistakes.push(questionId);
    }

    saveProgress();
    return removedFromMistakes;
  }

  // =========================================================================
  // Dashboard Rendering
  // =========================================================================
  function renderDashboard() {
    const data = state.quizData;
    const total = data.total_questions || data.questions.length;
    const qProgress = state.progress.questions;
    const solvedEntries = Object.values(qProgress);
    const solvedCount = solvedEntries.length;
    const masteredCount = solvedEntries.filter((entry) => entry.lastCorrect).length;
    const accuracy = solvedCount > 0 ? Math.round((masteredCount / solvedCount) * 100) : 0;
    const mistakesCount = state.progress.mistakes.length;
    const masteryPct = total > 0 ? Math.round((masteredCount / total) * 100) : 0;

    els.statTotal.textContent = String(total);
    els.statSolved.textContent = String(solvedCount);
    els.statAccuracy.textContent = `${accuracy}%`;
    els.statMistakes.textContent = String(mistakesCount);

    els.masteryFraction.textContent = `${masteredCount} / ${total} (${masteryPct}%)`;
    els.overallProgressBar.style.width = `${masteryPct}%`;
    els.overallProgressBarWrap.setAttribute('aria-valuenow', String(masteryPct));

    if (solvedCount === 0) {
      els.masteryHint.textContent = 'O‘rganishni boshlash uchun quyidagi rejimlardan birini tanlang';
      els.resetProgressBtn.classList.add('hidden');
    } else if (masteredCount === total && mistakesCount === 0) {
      els.masteryHint.textContent = 'Barcha 85 ta savol to‘liq o‘zlashtirildi!';
      els.resetProgressBtn.classList.remove('hidden');
    } else {
      els.masteryHint.textContent = `Yana ${total - masteredCount} ta savolni mustahkamlash qoldi`;
      els.resetProgressBtn.classList.remove('hidden');
    }

    // Practice button label
    els.startAllPracticeBtn.querySelector('span').textContent = `Barcha ${total} ta savolni boshlash`;

    // Exam selector metadata
    updateExamConfigUI();

    // Mistakes card
    els.mistakesCountPill.textContent = `${mistakesCount} ta xato savol`;
    if (mistakesCount > 0) {
      els.mistakesStatusBox.classList.add('has-mistakes');
      els.mistakesNote.textContent = 'To‘g‘ri topilgan har bir savol ro‘yxatdan darhol chiqariladi';
      els.startMistakesBtn.disabled = false;
    } else {
      els.mistakesStatusBox.classList.remove('has-mistakes');
      els.mistakesNote.textContent = solvedCount > 0
        ? 'Hozircha xato savollar yo‘q — ajoyib natija!'
        : 'Hozircha xato qilingan savollar yo‘q';
      els.startMistakesBtn.disabled = true;
    }

    renderSectionsGrid();
    renderExamHistory();
  }

  function updateExamConfigUI() {
    const count = state.selectedExamCount;
    const mins = Math.round((count * SECONDS_PER_EXAM_QUESTION) / 60);
    els.examConfigMeta.textContent = `${count} ta tasodifiy savol • ${mins} daqiqa taymer`;
    els.examCountGroup.querySelectorAll('.seg-btn').forEach((btn) => {
      const btnCount = Number(btn.dataset.count);
      btn.classList.toggle('active', btnCount === count);
      btn.setAttribute('aria-checked', String(btnCount === count));
    });
  }

  function renderSectionsGrid() {
    const data = state.quizData;
    const frag = document.createDocumentFragment();

    data.sections.forEach((sec) => {
      const secQuestions = data.questions.filter((q) => q.section_id === sec.id);
      const secTotal = secQuestions.length;
      const secMastered = secQuestions.filter((q) => {
        const entry = state.progress.questions[String(q.id)];
        return entry && entry.lastCorrect;
      }).length;
      const pct = secTotal > 0 ? Math.round((secMastered / secTotal) * 100) : 0;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'section-card';
      card.addEventListener('click', () => startPracticeSession(sec.id));

      const top = document.createElement('div');
      top.className = 'section-card-top';

      const numBadge = document.createElement('span');
      numBadge.className = 'section-num';
      numBadge.textContent = `${sec.id}-bo‘lim`;

      const rangeBadge = document.createElement('span');
      rangeBadge.className = 'section-range';
      rangeBadge.textContent = `№ ${sec.range}`;

      top.append(numBadge, rangeBadge);

      const nameEl = document.createElement('div');
      nameEl.className = 'section-name';
      nameEl.lang = 'ru';
      nameEl.textContent = sec.name;

      const progRow = document.createElement('div');
      progRow.className = 'section-progress-row';

      const countSpan = document.createElement('span');
      countSpan.textContent = `${secMastered} / ${secTotal} o‘zlashtirildi`;

      const pctSpan = document.createElement('span');
      pctSpan.textContent = `${pct}%`;

      progRow.append(countSpan, pctSpan);

      const track = document.createElement('div');
      track.className = 'progress-track';
      const fill = document.createElement('div');
      fill.className = 'progress-fill';
      fill.style.width = `${pct}%`;
      track.appendChild(fill);

      card.append(top, nameEl, progRow, track);
      frag.appendChild(card);
    });

    els.sectionsGrid.innerHTML = '';
    els.sectionsGrid.appendChild(frag);
  }

  function renderExamHistory() {
    const history = state.progress.examHistory || [];
    if (history.length === 0) {
      els.historyBlock.classList.add('hidden');
      return;
    }

    els.historyBlock.classList.remove('hidden');
    const frag = document.createDocumentFragment();

    history.slice(0, 5).forEach((item) => {
      const row = document.createElement('div');
      row.className = 'history-item';

      const left = document.createElement('div');
      left.className = 'history-left';

      const title = document.createElement('span');
      title.className = 'history-title';
      title.textContent = `Imtihon (${item.total} ta savol) — ${item.correct} / ${item.total} to‘g‘ri`;

      const meta = document.createElement('span');
      meta.className = 'history-meta';
      meta.textContent = `${formatDateUz(item.date)} • Sarflangan vaqt: ${formatTime(item.durationSec)}`;

      left.append(title, meta);

      const scoreBadge = document.createElement('span');
      const tone = item.percent >= 80 ? 'good' : item.percent >= 60 ? 'mid' : 'low';
      scoreBadge.className = `history-score ${tone}`;
      scoreBadge.textContent = `${item.percent}%`;

      row.append(left, scoreBadge);
      frag.appendChild(row);
    });

    els.historyList.innerHTML = '';
    els.historyList.appendChild(frag);
  }

  // =========================================================================
  // Session Builders (with Fisher-Yates Option Shuffling!)
  // =========================================================================
  function prepareSessionItem(q) {
    const correctText = q.options[q.correct_answer];
    // Shuffle option texts randomly so user cannot memorize letter keys (A/B/C/D)
    const rawTexts = OPTION_LABELS
      .map((key) => q.options[key])
      .filter((txt) => typeof txt === 'string');
    const shuffledTexts = shuffleArray(rawTexts);

    return {
      question: q,
      correctText,
      shuffledOptions: shuffledTexts.map((text, idx) => ({
        displayLabel: OPTION_LABELS[idx],
        text,
      })),
      selectedText: null,
      isCorrect: null,
      translationRevealed: false,
      clearedFromMistakes: false,
    };
  }

  function startPracticeSession(sectionId = null) {
    const data = state.quizData;
    let sourceQuestions = sectionId
      ? data.questions.filter((q) => q.section_id === sectionId)
      : data.questions.slice();

    if (els.shufflePracticeQuestions.checked) {
      sourceQuestions = shuffleArray(sourceQuestions);
    }

    const section = sectionId ? data.sections.find((s) => s.id === sectionId) : null;
    const title = section ? `${section.id}-bo‘lim: ${section.name}` : `Barcha ${sourceQuestions.length} ta savol`;

    beginSession({
      mode: 'practice',
      sectionId,
      title,
      questions: sourceQuestions,
    });
  }

  function startExamSession() {
    const data = state.quizData;
    const count = Math.min(state.selectedExamCount, data.questions.length);
    const sampled = shuffleArray(data.questions).slice(0, count);

    beginSession({
      mode: 'exam',
      sectionId: null,
      title: `Imtihon sessiyasi (${count} ta savol)`,
      questions: sampled,
      durationSec: count * SECONDS_PER_EXAM_QUESTION,
    });
  }

  function startMistakesSession() {
    const mistakeIds = new Set(state.progress.mistakes);
    const mistakeQuestions = state.quizData.questions.filter((q) => mistakeIds.has(q.id));

    if (mistakeQuestions.length === 0) {
      showToast('Hozircha xato qilingan savollar yo‘q!');
      return;
    }

    beginSession({
      mode: 'mistakes',
      sectionId: null,
      title: `Xatolar ustida ishlash (${mistakeQuestions.length} ta)`,
      questions: shuffleArray(mistakeQuestions),
    });
  }

  function beginSession({ mode, sectionId, title, questions, durationSec = 0 }) {
    stopTimer();

    state.session = {
      mode,
      sectionId,
      title,
      items: questions.map(prepareSessionItem),
      currentIndex: 0,
      startedAt: Date.now(),
      durationSec,
      remainingSec: durationSec,
      finished: false,
      elapsedSec: 0,
    };

    // Collapse navigator on small mobile screens to keep card above the fold
    state.navPanelOpen = window.innerWidth >= 900 && questions.length <= 35;
    applyNavPanelState();

    setupQuizHeaderForMode();
    renderNavLegend();
    renderQuestionNavGrid();
    renderCurrentQuestion();
    showView('quiz');

    if (mode === 'exam') {
      startExamTimer();
    }
  }

  // =========================================================================
  // Exam Timer
  // =========================================================================
  function startExamTimer() {
    updateTimerDisplay();
    state.timerInterval = setInterval(() => {
      if (!state.session || state.session.finished) {
        stopTimer();
        return;
      }
      state.session.remainingSec -= 1;
      updateTimerDisplay();
      if (state.session.remainingSec <= 0) {
        stopTimer();
        showToast('Vaqt tugadi! Imtihon natijalari hisoblandi.');
        finalizeSession();
      }
    }, 1000);
  }

  function stopTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  function updateTimerDisplay() {
    if (!state.session) return;
    const rem = Math.max(0, state.session.remainingSec);
    els.examTimerText.textContent = formatTime(rem);
    els.examTimerBadge.classList.toggle('timer-urgent', rem <= 60);
  }

  // =========================================================================
  // Quiz Rendering
  // =========================================================================
  function setupQuizHeaderForMode() {
    const { mode, title, items } = state.session;
    els.quizSessionTitle.textContent = title;
    els.navRangeBadge.textContent = `1–${items.length}`;

    if (mode === 'exam') {
      els.quizModeBadge.textContent = 'Imtihon rejimi';
      els.quizModeBadge.className = 'pill pill-amber';
      els.examTimerBadge.classList.remove('hidden');
      els.liveScoreWrap.classList.add('hidden');
      els.finishEarlyBtn.textContent = 'Imtihonni yakunlash';
    } else if (mode === 'mistakes') {
      els.quizModeBadge.textContent = 'Xatolar ustida ishlash';
      els.quizModeBadge.className = 'pill pill-red';
      els.examTimerBadge.classList.add('hidden');
      els.liveScoreWrap.classList.remove('hidden');
      els.finishEarlyBtn.textContent = 'Natijani ko‘rish';
    } else {
      els.quizModeBadge.textContent = 'Mashq rejimi';
      els.quizModeBadge.className = 'pill pill-primary';
      els.examTimerBadge.classList.add('hidden');
      els.liveScoreWrap.classList.remove('hidden');
      els.finishEarlyBtn.textContent = 'Natijani ko‘rish';
    }
  }

  function renderNavLegend() {
    const isExam = state.session.mode === 'exam';
    const items = isExam
      ? [
          { cls: 'dot-current', label: 'Joriy' },
          { cls: 'dot-answered', label: 'Belgilangan' },
          { cls: 'dot-unanswered', label: 'Javobsiz' },
        ]
      : [
          { cls: 'dot-current', label: 'Joriy' },
          { cls: 'dot-correct', label: 'To‘g‘ri' },
          { cls: 'dot-wrong', label: 'Xato' },
          { cls: 'dot-unanswered', label: 'Yechilmagan' },
        ];

    els.navLegend.innerHTML = '';
    items.forEach((it) => {
      const span = document.createElement('span');
      span.className = 'legend-item';
      const dot = document.createElement('span');
      dot.className = `legend-dot ${it.cls}`;
      span.append(dot, document.createTextNode(it.label));
      els.navLegend.appendChild(span);
    });
  }

  function applyNavPanelState() {
    els.navPanelBody.classList.toggle('hidden', !state.navPanelOpen);
    els.toggleNavPanelBtn.setAttribute('aria-expanded', String(state.navPanelOpen));
    els.navChevron.classList.toggle('open', state.navPanelOpen);
  }

  function renderQuestionNavGrid() {
    const session = state.session;
    const frag = document.createDocumentFragment();

    session.items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = getNavBtnClass(item, idx, session.currentIndex, session.mode);
      btn.textContent = String(idx + 1);
      btn.setAttribute('aria-label', `${idx + 1}-savolga o‘tish`);
      btn.dataset.index = String(idx);
      btn.addEventListener('click', () => goToQuestion(idx));
      frag.appendChild(btn);
    });

    els.questionNavGrid.innerHTML = '';
    els.questionNavGrid.appendChild(frag);
  }

  function getNavBtnClass(item, idx, currentIdx, mode) {
    const classes = ['q-nav-btn'];
    if (idx === currentIdx) {
      classes.push('is-current');
    } else if (item.selectedText !== null) {
      if (mode === 'exam') {
        classes.push('is-answered');
      } else {
        classes.push(item.isCorrect ? 'is-correct' : 'is-wrong');
      }
    }
    return classes.join(' ');
  }

  function updateNavGridStates() {
    const session = state.session;
    const buttons = els.questionNavGrid.children;
    for (let i = 0; i < buttons.length; i++) {
      buttons[i].className = getNavBtnClass(session.items[i], i, session.currentIndex, session.mode);
    }
    const activeBtn = buttons[session.currentIndex];
    if (activeBtn && state.navPanelOpen) {
      activeBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  function updateQuizProgressHeader() {
    const session = state.session;
    const total = session.items.length;
    const currentNum = session.currentIndex + 1;
    const answeredCount = session.items.filter((it) => it.selectedText !== null).length;
    const pct = Math.round((answeredCount / total) * 100);

    els.quizProgressLabel.textContent = `${currentNum} / ${total} savol`;
    els.quizAnsweredLabel.textContent = `Javob berilgan: ${answeredCount} / ${total}`;
    els.quizProgressBar.style.width = `${pct}%`;
    els.quizProgressBarWrap.setAttribute('aria-valuenow', String(pct));

    if (session.mode !== 'exam') {
      const ok = session.items.filter((it) => it.isCorrect === true).length;
      const bad = session.items.filter((it) => it.isCorrect === false).length;
      els.liveCorrectCount.textContent = String(ok);
      els.liveWrongCount.textContent = String(bad);
    }
  }

  function renderCurrentQuestion() {
    const session = state.session;
    const idx = session.currentIndex;
    const item = session.items[idx];
    const q = item.question;
    const isExam = session.mode === 'exam';
    const isAnswered = item.selectedText !== null;

    updateQuizProgressHeader();
    updateNavGridStates();

    // Header info
    els.questionOrderBadge.textContent = `Savol #${idx + 1}`;
    els.questionOriginalId.textContent = `Baza №${q.id}`;
    els.questionSectionPill.textContent = q.section_name;
    els.questionText.textContent = q.question;

    // Optional "Tarjimani ko‘rish" button: visible ONLY in practice & mistakes before answering
    if (!isExam && !isAnswered) {
      els.preTranslationWrap.classList.remove('hidden');
      els.preTranslationContent.textContent = q.translation_uz;
      els.preTranslationBox.classList.toggle('hidden', !item.translationRevealed);
      els.toggleTranslationBtn.setAttribute('aria-expanded', String(item.translationRevealed));
      els.toggleTranslationText.textContent = item.translationRevealed
        ? 'Tarjimani yashirish'
        : 'Tarjimani ko‘rish';
    } else {
      els.preTranslationWrap.classList.add('hidden');
      els.preTranslationBox.classList.add('hidden');
    }

    // Render shuffled options
    renderOptions(item, isExam, isAnswered);

    // Render immediate 2-block Uzbek explanation (Practice & Mistakes after answer)
    if (!isExam && isAnswered) {
      renderExplanationPanel(item);
    } else {
      els.explanationPanel.classList.add('hidden');
    }

    // Footer buttons
    els.prevQuestionBtn.disabled = idx === 0;
    const isLast = idx === session.items.length - 1;
    if (isLast) {
      els.nextBtnText.textContent = isExam ? 'Imtihonni yakunlash' : 'Natijani ko‘rish';
    } else {
      els.nextBtnText.textContent = 'Keyingi savol';
    }
  }

  function renderOptions(item, isExam, isAnswered) {
    const frag = document.createDocumentFragment();

    item.shuffledOptions.forEach((opt, optIndex) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';

      const isSelected = item.selectedText === opt.text;
      const isCorrectOpt = opt.text === item.correctText;

      let stateIconChar = '';
      if (isExam) {
        if (isSelected) {
          btn.classList.add('selected-exam');
        }
      } else if (isAnswered) {
        btn.disabled = true;
        if (isCorrectOpt) {
          btn.classList.add('is-correct');
          stateIconChar = '✓';
        } else if (isSelected) {
          btn.classList.add('is-wrong');
          stateIconChar = '✕';
        } else {
          btn.classList.add('is-dimmed');
        }
      }

      const letterEl = document.createElement('span');
      letterEl.className = 'option-letter';
      letterEl.textContent = opt.displayLabel;

      const textEl = document.createElement('span');
      textEl.className = 'option-text';
      textEl.lang = 'ru';
      textEl.textContent = opt.text;

      const rightMeta = document.createElement('span');
      rightMeta.className = 'option-right-meta';

      if (stateIconChar) {
        const iconSpan = document.createElement('span');
        iconSpan.className = 'option-state-icon';
        iconSpan.setAttribute('aria-hidden', 'true');
        iconSpan.textContent = stateIconChar;
        rightMeta.appendChild(iconSpan);
      } else {
        const keycap = document.createElement('span');
        keycap.className = 'option-keycap';
        keycap.textContent = String(optIndex + 1);
        rightMeta.appendChild(keycap);
      }

      btn.append(letterEl, textEl, rightMeta);
      btn.addEventListener('click', () => handleOptionSelect(optIndex));
      frag.appendChild(btn);
    });

    els.optionsList.innerHTML = '';
    els.optionsList.appendChild(frag);
  }

  function renderExplanationPanel(item) {
    const q = item.question;
    els.explanationPanel.classList.remove('hidden', 'state-correct', 'state-wrong');
    els.explanationPanel.classList.add(item.isCorrect ? 'state-correct' : 'state-wrong');

    els.explanationStatusIcon.textContent = item.isCorrect ? '✓' : '✕';
    els.explanationStatusTitle.textContent = item.isCorrect
      ? 'To‘g‘ri javob!'
      : 'Noto‘g‘ri javob';

    els.mistakeClearedBadge.classList.toggle(
      'hidden',
      !(state.session.mode === 'mistakes' && item.clearedFromMistakes)
    );

    els.expSectionName.textContent = q.section_name;
    els.expOriginalTopic.textContent = q.original_topic;
    els.expTranslationText.textContent = q.translation_uz;
    els.expExplanationText.textContent = q.explanation_uz;
  }

  // =========================================================================
  // Quiz Interactions
  // =========================================================================
  function handleOptionSelect(optIndex) {
    const session = state.session;
    if (!session || session.finished) return;

    const item = session.items[session.currentIndex];
    const chosen = item.shuffledOptions[optIndex];
    if (!chosen) return;

    if (session.mode === 'exam') {
      // Exam mode: allow selecting or changing before submission; check strictly by text
      item.selectedText = chosen.text;
      item.isCorrect = chosen.text === item.correctText;
      renderCurrentQuestion();
      return;
    }

    // Practice & Mistakes mode: lock after first choice
    if (item.selectedText !== null) return;

    item.selectedText = chosen.text;
    // Check correctness strictly by option text (shuffled-safe)
    item.isCorrect = chosen.text === item.correctText;

    const cleared = recordAnswerOutcome(item.question.id, item.isCorrect);
    item.clearedFromMistakes = cleared;

    if (session.mode === 'mistakes' && cleared) {
      showToast('To‘g‘ri! Savol xatolar ro‘yxatidan chiqarildi.', 'success');
    }

    renderCurrentQuestion();
  }

  function togglePreTranslation() {
    const session = state.session;
    if (!session || session.mode === 'exam') return;
    const item = session.items[session.currentIndex];
    if (item.selectedText !== null) return;

    item.translationRevealed = !item.translationRevealed;
    els.preTranslationBox.classList.toggle('hidden', !item.translationRevealed);
    els.toggleTranslationBtn.setAttribute('aria-expanded', String(item.translationRevealed));
    els.toggleTranslationText.textContent = item.translationRevealed
      ? 'Tarjimani yashirish'
      : 'Tarjimani ko‘rish';
  }

  function goToQuestion(index) {
    const session = state.session;
    if (!session) return;
    const clamped = Math.max(0, Math.min(session.items.length - 1, index));
    session.currentIndex = clamped;
    renderCurrentQuestion();
    els.questionCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function handleNextOrFinish() {
    const session = state.session;
    if (!session) return;

    if (session.currentIndex < session.items.length - 1) {
      goToQuestion(session.currentIndex + 1);
    } else {
      requestFinishSession();
    }
  }

  function requestFinishSession() {
    const session = state.session;
    if (!session || session.finished) return;

    const unanswered = session.items.filter((it) => it.selectedText === null).length;

    if (session.mode === 'exam') {
      const msg = unanswered > 0
        ? `Hali ${unanswered} ta savolga javob berilmadi. Baribir imtihonni yakunlab, natijalarni ko‘rmoqchimisiz?`
        : 'Barcha savollarga javob berildi. Imtihonni yakunlab, natijalarni hisoblaymizmi?';
      openModal({
        title: 'Imtihonni yakunlash',
        body: msg,
        confirmText: 'Ha, yakunlash',
        onConfirm: () => {
          closeModal();
          finalizeSession();
        },
      });
    } else {
      if (unanswered > 0 && unanswered < session.items.length) {
        openModal({
          title: 'Mashqni yakunlash',
          body: `Hali ${unanswered} ta savol yechilmagan. Hozirgacha bo‘lgan natijalarni ko‘rasizmi?`,
          confirmText: 'Natijani ko‘rish',
          onConfirm: () => {
            closeModal();
            finalizeSession();
          },
        });
      } else {
        finalizeSession();
      }
    }
  }

  function requestReturnHome() {
    if (state.session && !state.session.finished && !els.quizView.classList.contains('hidden')) {
      const isExam = state.session.mode === 'exam';
      openModal({
        title: 'Bosh sahifaga qaytish',
        body: isExam
          ? 'Imtihon hali yakunlanmadi. Chiqib ketsangiz, joriy imtihon sessiyasi bekor qilinadi.'
          : 'Joriy mashqdan chiqib bosh sahifaga qaytmoqchimisiz? Hozirgacha javob berilgan natijalar saqlangan.',
        confirmText: 'Bosh sahifaga qaytish',
        danger: isExam,
        onConfirm: () => {
          closeModal();
          stopTimer();
          state.session = null;
          renderDashboard();
          showView('dashboard');
        },
      });
      return;
    }

    stopTimer();
    state.session = null;
    renderDashboard();
    showView('dashboard');
  }

  // =========================================================================
  // Session Finalization & Results View
  // =========================================================================
  function finalizeSession() {
    const session = state.session;
    if (!session || session.finished) return;

    stopTimer();
    session.finished = true;
    session.elapsedSec = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));
    if (session.mode === 'exam' && session.elapsedSec > session.durationSec) {
      session.elapsedSec = session.durationSec;
    }

    // In Exam mode, persist all answered results to localStorage now
    if (session.mode === 'exam') {
      session.items.forEach((item) => {
        if (item.selectedText !== null) {
          item.isCorrect = item.selectedText === item.correctText;
          recordAnswerOutcome(item.question.id, item.isCorrect);
        } else {
          item.isCorrect = false;
        }
      });

      const correct = session.items.filter((it) => it.selectedText !== null && it.isCorrect).length;
      const total = session.items.length;
      const percent = Math.round((correct / total) * 100);

      state.progress.examHistory.unshift({
        date: new Date().toISOString(),
        total,
        correct,
        percent,
        durationSec: session.elapsedSec,
      });
      state.progress.examHistory = state.progress.examHistory.slice(0, 10);
      saveProgress();
    }

    state.reviewFilter = 'all';
    state.allReviewsExpanded = false;
    renderResultsView();
    showView('results');
  }

  function renderResultsView() {
    const session = state.session;
    const total = session.items.length;
    const correct = session.items.filter((it) => it.selectedText !== null && it.isCorrect === true).length;
    const wrong = session.items.filter((it) => it.selectedText !== null && it.isCorrect === false).length;
    const skipped = session.items.filter((it) => it.selectedText === null).length;
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;

    // Animated ring
    const circumference = 2 * Math.PI * 52;
    const offset = circumference * (1 - percent / 100);
    els.scoreRingFill.style.strokeDasharray = String(circumference);
    els.scoreRingFill.classList.remove('ring-good', 'ring-mid', 'ring-low');
    els.scoreRingFill.classList.add(percent >= 80 ? 'ring-good' : percent >= 60 ? 'ring-mid' : 'ring-low');
    els.scoreRingFill.style.strokeDashoffset = String(circumference);
    requestAnimationFrame(() => {
      els.scoreRingFill.style.strokeDashoffset = String(offset);
    });

    els.resultPercentText.textContent = `${percent}%`;

    // Mode badge & verdict
    if (session.mode === 'exam') {
      els.resultModeBadge.textContent = 'Imtihon natijasi';
      els.resultModeBadge.className = 'pill pill-amber';
    } else if (session.mode === 'mistakes') {
      els.resultModeBadge.textContent = 'Xatolar ustida ishlash yakuni';
      els.resultModeBadge.className = 'pill pill-red';
    } else {
      els.resultModeBadge.textContent = 'Mashq yakuni';
      els.resultModeBadge.className = 'pill pill-primary';
    }

    if (percent >= 86) {
      els.resultVerdict.textContent = 'A’lo natija!';
    } else if (percent >= 71) {
      els.resultVerdict.textContent = 'Yaxshi natija!';
    } else if (percent >= 56) {
      els.resultVerdict.textContent = 'Qoniqarli natija';
    } else {
      els.resultVerdict.textContent = 'Ko‘proq mashq qilish kerak';
    }

    els.resultSubtext.textContent = `${session.title}: ${total} ta savoldan ${correct} tasiga to‘g‘ri javob berdingiz.`;

    els.resCorrect.textContent = String(correct);
    els.resWrong.textContent = String(wrong);
    els.resSkipped.textContent = String(skipped);
    els.resSkippedWrap.classList.toggle('hidden', skipped === 0);

    els.resTime.textContent = formatTime(session.elapsedSec);
    els.resTimeWrap.classList.remove('hidden');

    // Action buttons
    const hasMistakesNow = state.progress.mistakes.length > 0;
    els.resultRetryWrongBtn.classList.toggle('hidden', !hasMistakesNow);
    els.resultRetryWrongBtn.textContent = `Xatolarni qayta yechish (${state.progress.mistakes.length})`;
    els.resultRestartBtn.textContent = session.mode === 'exam' ? 'Yangi imtihon' : 'Qayta boshlash';

    // Update filter buttons with counts
    const filterBtns = els.reviewFilterGroup.querySelectorAll('.filter-pill');
    filterBtns.forEach((btn) => {
      const f = btn.dataset.filter;
      btn.classList.toggle('active', f === state.reviewFilter);
      if (f === 'all') btn.textContent = `Barchasi (${total})`;
      if (f === 'wrong') btn.textContent = `Xatolar (${wrong + skipped})`;
      if (f === 'correct') btn.textContent = `To‘g‘rilar (${correct})`;
    });

    els.toggleAllReviewBtn.textContent = state.allReviewsExpanded ? 'Barchasini yopish' : 'Barchasini ochish';
    renderReviewList();
  }

  function renderReviewList() {
    const session = state.session;
    const filtered = session.items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (state.reviewFilter === 'correct') return item.selectedText !== null && item.isCorrect === true;
        if (state.reviewFilter === 'wrong') return item.selectedText === null || item.isCorrect === false;
        return true;
      });

    els.reviewList.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'review-empty';
      empty.textContent = state.reviewFilter === 'wrong'
        ? 'Bu sessiyada xato savol yo‘q — mukammal!'
        : 'Ushbu filtr bo‘yicha savollar topilmadi.';
      els.reviewList.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();

    filtered.forEach(({ item, idx }) => {
      const q = item.question;
      const isSkipped = item.selectedText === null;
      const isCorrect = !isSkipped && item.isCorrect === true;

      const details = document.createElement('details');
      details.className = `review-item ${isSkipped ? 'rev-skipped' : isCorrect ? 'rev-correct' : 'rev-wrong'}`;
      if (state.allReviewsExpanded) {
        details.open = true;
      }

      // Summary row
      const summary = document.createElement('summary');
      summary.className = 'review-summary';

      const sumLeft = document.createElement('div');
      sumLeft.className = 'review-sum-left';

      const sumMeta = document.createElement('div');
      sumMeta.className = 'review-sum-meta';

      const idxSpan = document.createElement('span');
      idxSpan.className = 'review-index';
      idxSpan.textContent = `#${idx + 1} (Baza №${q.id})`;

      const statusPill = document.createElement('span');
      statusPill.className = `review-status-pill ${isSkipped ? 'skip' : isCorrect ? 'ok' : 'bad'}`;
      statusPill.textContent = isSkipped ? 'Javobsiz' : isCorrect ? 'To‘g‘ri' : 'Xato';

      sumMeta.append(idxSpan, statusPill);

      const qPreview = document.createElement('div');
      qPreview.className = 'review-q-preview';
      qPreview.lang = 'ru';
      qPreview.textContent = q.question;

      sumLeft.append(sumMeta, qPreview);

      const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      chevron.setAttribute('class', 'review-chevron');
      chevron.setAttribute('viewBox', '0 0 24 24');
      chevron.setAttribute('fill', 'none');
      chevron.setAttribute('stroke', 'currentColor');
      chevron.setAttribute('stroke-width', '2');
      chevron.setAttribute('stroke-linecap', 'round');
      chevron.setAttribute('stroke-linejoin', 'round');
      chevron.setAttribute('aria-hidden', 'true');
      const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      poly.setAttribute('points', '6 9 12 15 18 9');
      chevron.appendChild(poly);

      summary.append(sumLeft, chevron);

      // Expanded body
      const body = document.createElement('div');
      body.className = 'review-body';

      // Topic & section tags
      const tags = document.createElement('div');
      tags.className = 'topic-tags';

      const secTag = document.createElement('span');
      secTag.className = 'topic-tag';
      const secLbl = document.createElement('span');
      secLbl.className = 'topic-tag-label';
      secLbl.textContent = 'Bo‘lim:';
      const secVal = document.createElement('span');
      secVal.lang = 'ru';
      secVal.textContent = q.section_name;
      secTag.append(secLbl, secVal);

      const topTag = document.createElement('span');
      topTag.className = 'topic-tag';
      const topLbl = document.createElement('span');
      topLbl.className = 'topic-tag-label';
      topLbl.textContent = 'Asl mavzu:';
      const topVal = document.createElement('span');
      topVal.lang = 'ru';
      topVal.textContent = q.original_topic;
      topTag.append(topLbl, topVal);

      tags.append(secTag, topTag);

      // Options comparison
      const optsGrid = document.createElement('div');
      optsGrid.className = 'review-options-grid';

      item.shuffledOptions.forEach((opt) => {
        const isOptCorrect = opt.text === item.correctText;
        const isOptUser = opt.text === item.selectedText;

        const row = document.createElement('div');
        row.className = 'review-opt-row';
        if (isOptCorrect) row.classList.add('opt-correct');
        else if (isOptUser) row.classList.add('opt-wrong');

        const badge = document.createElement('span');
        badge.className = 'review-opt-badge';
        badge.textContent = opt.displayLabel;

        const txt = document.createElement('span');
        txt.className = 'review-opt-text';
        txt.lang = 'ru';
        txt.textContent = opt.text;

        row.append(badge, txt);

        if (isOptCorrect) {
          const flag = document.createElement('span');
          flag.className = 'review-opt-flag flag-correct';
          flag.textContent = isOptUser ? 'Sizning javob ✓' : 'To‘g‘ri javob';
          row.appendChild(flag);
        } else if (isOptUser) {
          const flag = document.createElement('span');
          flag.className = 'review-opt-flag flag-wrong';
          flag.textContent = 'Sizning javob';
          row.appendChild(flag);
        }

        optsGrid.appendChild(row);
      });

      // 2-Block Uzbek Translation & Explanation
      const expBlocks = document.createElement('div');
      expBlocks.className = 'explanation-blocks';

      const trBlock = document.createElement('div');
      trBlock.className = 'exp-block exp-block-translation';
      const trHead = document.createElement('div');
      trHead.className = 'exp-block-head';
      trHead.textContent = 'Savol tarjimasi';
      const trText = document.createElement('p');
      trText.className = 'exp-block-text';
      trText.textContent = q.translation_uz;
      trBlock.append(trHead, trText);

      const exBlock = document.createElement('div');
      exBlock.className = 'exp-block exp-block-detail';
      const exHead = document.createElement('div');
      exHead.className = 'exp-block-head';
      exHead.textContent = 'Tushuntirish';
      const exText = document.createElement('p');
      exText.className = 'exp-block-text';
      exText.textContent = q.explanation_uz;
      exBlock.append(exHead, exText);

      expBlocks.append(trBlock, exBlock);

      body.append(tags, optsGrid, expBlocks);
      details.append(summary, body);
      frag.appendChild(details);
    });

    els.reviewList.appendChild(frag);
  }

  // =========================================================================
  // Keyboard Shortcuts (1-4 options, Enter next, Arrows navigate, T translate)
  // =========================================================================
  function handleKeydown(event) {
    // Modal Escape
    if (!els.confirmModal.classList.contains('hidden')) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
      }
      return;
    }

    // Active only inside Quiz view
    if (els.quizView.classList.contains('hidden') || !state.session || state.session.finished) {
      return;
    }

    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const tag = (event.target && event.target.tagName) ? event.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    const key = event.key;

    if (key >= '1' && key <= '4') {
      event.preventDefault();
      handleOptionSelect(Number(key) - 1);
      return;
    }

    if (key === 'Enter') {
      const activeEl = document.activeElement;
      const isControlBtn = activeEl && activeEl.matches &&
        activeEl.matches('#prevQuestionBtn, #toggleNavPanelBtn, .q-nav-btn, #themeToggleBtn, #homeNavBtn, #brandBtn, #toggleTranslationBtn, #finishEarlyBtn');
      if (isControlBtn) return;
      event.preventDefault();
      handleNextOrFinish();
      return;
    }

    if (key === 'ArrowRight') {
      if (state.session.currentIndex < state.session.items.length - 1) {
        event.preventDefault();
        goToQuestion(state.session.currentIndex + 1);
      }
      return;
    }

    if (key === 'ArrowLeft') {
      if (state.session.currentIndex > 0) {
        event.preventDefault();
        goToQuestion(state.session.currentIndex - 1);
      }
      return;
    }

    if (key === 't' || key === 'T') {
      if (state.session.mode !== 'exam') {
        const currentItem = state.session.items[state.session.currentIndex];
        if (currentItem && currentItem.selectedText === null) {
          event.preventDefault();
          togglePreTranslation();
        }
      }
    }
  }

  // =========================================================================
  // Event Binding
  // =========================================================================
  function bindEvents() {
    els.themeToggleBtn.addEventListener('click', toggleTheme);
    els.brandBtn.addEventListener('click', requestReturnHome);
    els.homeNavBtn.addEventListener('click', requestReturnHome);

    els.retryFetchBtn.addEventListener('click', loadQuizData);
    els.manualJsonInput.addEventListener('change', handleManualJsonUpload);

    // Dashboard
    els.startAllPracticeBtn.addEventListener('click', () => startPracticeSession(null));
    els.startExamBtn.addEventListener('click', startExamSession);
    els.startMistakesBtn.addEventListener('click', startMistakesSession);

    els.examCountGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      state.selectedExamCount = Number(btn.dataset.count);
      updateExamConfigUI();
    });

    els.resetProgressBtn.addEventListener('click', () => {
      openModal({
        title: 'Statistikani tozalash',
        body: 'Barcha yechilgan savollar statistikasi, xatolar ro‘yxati va imtihon tarixi o‘chiriladi. Davom etasizmi?',
        confirmText: 'Ha, tozalash',
        danger: true,
        onConfirm: () => {
          closeModal();
          state.progress = defaultProgress();
          saveProgress();
          renderDashboard();
          showToast('Barcha statistika tozalandi.');
        },
      });
    });

    // Quiz view
    els.toggleNavPanelBtn.addEventListener('click', () => {
      state.navPanelOpen = !state.navPanelOpen;
      applyNavPanelState();
      if (state.navPanelOpen) {
        updateNavGridStates();
      }
    });

    els.toggleTranslationBtn.addEventListener('click', togglePreTranslation);
    els.prevQuestionBtn.addEventListener('click', () => goToQuestion(state.session.currentIndex - 1));
    els.nextQuestionBtn.addEventListener('click', handleNextOrFinish);
    els.finishEarlyBtn.addEventListener('click', requestFinishSession);

    // Results view
    els.resultHomeBtn.addEventListener('click', () => {
      state.session = null;
      renderDashboard();
      showView('dashboard');
    });

    els.resultRetryWrongBtn.addEventListener('click', () => {
      startMistakesSession();
    });

    els.resultRestartBtn.addEventListener('click', () => {
      const prev = state.session;
      if (!prev) return;
      if (prev.mode === 'exam') {
        startExamSession();
      } else if (prev.mode === 'mistakes') {
        startMistakesSession();
      } else {
        startPracticeSession(prev.sectionId);
      }
    });

    els.reviewFilterGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      state.reviewFilter = btn.dataset.filter;
      els.reviewFilterGroup.querySelectorAll('.filter-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderReviewList();
    });

    els.toggleAllReviewBtn.addEventListener('click', () => {
      state.allReviewsExpanded = !state.allReviewsExpanded;
      els.toggleAllReviewBtn.textContent = state.allReviewsExpanded ? 'Barchasini yopish' : 'Barchasini ochish';
      els.reviewList.querySelectorAll('details.review-item').forEach((d) => {
        d.open = state.allReviewsExpanded;
      });
    });

    // Modal
    els.modalCancelBtn.addEventListener('click', closeModal);
    els.modalConfirmBtn.addEventListener('click', () => {
      if (typeof state.modalConfirmCallback === 'function') {
        state.modalConfirmCallback();
      } else {
        closeModal();
      }
    });
    els.confirmModal.addEventListener('click', (e) => {
      if (e.target === els.confirmModal) closeModal();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeydown);
  }

  // =========================================================================
  // Boot
  // =========================================================================
  bindEvents();
  loadQuizData();
})();

/**
 * FLUENTLY - AI Vocabulary & Sentence Completion Quiz
 * Generates randomized vocabulary and fill-in-the-blank questions via AI
 * with instant feedback, explanations, and score tracking.
 */

class QuizStudio {
  constructor() {
    this.questions = [];
    this.currentIndex = 0;
    this.score = 0;
    this.answered = false;
    this.isLoading = false;
    this.source = 'gemini';

    this.initElements();
    this.initEvents();
    this.generateQuiz();
  }

  initElements() {
    this.levelSelect = document.getElementById('quiz-level-select');
    this.topicSelect = document.getElementById('quiz-topic-select');
    this.generateBtn = document.getElementById('btn-generate-quiz');
    this.retryBtn = document.getElementById('btn-retry-ai-quiz');
    this.nextBtn = document.getElementById('btn-next-quiz-question');

    this.counterEl = document.getElementById('ai-quiz-counter');
    this.sourceBadgeEl = document.getElementById('ai-quiz-source-badge');
    this.scoreEl = document.getElementById('ai-quiz-score');
    this.totalEl = document.getElementById('ai-quiz-total');
    this.progressFillEl = document.getElementById('ai-quiz-progress-fill');

    this.loadingCard = document.getElementById('ai-quiz-loading');
    this.questionCard = document.getElementById('ai-quiz-question-card');
    this.summaryCard = document.getElementById('ai-quiz-summary');

    this.categoryEl = document.getElementById('ai-quiz-category');
    this.questionTextEl = document.getElementById('ai-quiz-question-text');
    this.optionsEl = document.getElementById('ai-quiz-options');
    this.feedbackEl = document.getElementById('ai-quiz-feedback');
    this.feedbackTitleEl = document.getElementById('ai-quiz-feedback-title');
    this.feedbackDescEl = document.getElementById('ai-quiz-feedback-desc');

    this.summaryIconEl = document.getElementById('ai-quiz-summary-icon');
    this.summaryTitleEl = document.getElementById('ai-quiz-summary-title');
    this.summaryStatsEl = document.getElementById('ai-quiz-summary-stats');
  }

  initEvents() {
    if (this.generateBtn) {
      this.generateBtn.addEventListener('click', () => this.generateQuiz());
    }
    if (this.retryBtn) {
      this.retryBtn.addEventListener('click', () => this.generateQuiz());
    }
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => this.nextQuestion());
    }
    if (this.levelSelect) {
      this.levelSelect.addEventListener('change', () => this.generateQuiz());
    }
    if (this.topicSelect) {
      this.topicSelect.addEventListener('change', () => this.generateQuiz());
    }
  }

  async generateQuiz() {
    if (this.isLoading || !this.questionCard) return;

    this.isLoading = true;
    this.currentIndex = 0;
    this.score = 0;
    this.answered = false;

    if (this.generateBtn) this.generateBtn.disabled = true;
    this.loadingCard.style.display = 'flex';
    this.questionCard.style.display = 'none';
    this.summaryCard.style.display = 'none';

    const level = this.levelSelect ? this.levelSelect.value : 'B2';
    const topic = this.topicSelect ? this.topicSelect.value : 'mixed';

    try {
      const result = await window.aiService.generateVocabQuizQuestions(5, level, topic);
      this.questions = result.questions || [];
      this.source = result.source || 'local';
    } catch (e) {
      console.error('Failed to generate quiz:', e);
      this.questions = [];
    } finally {
      this.isLoading = false;
      if (this.generateBtn) this.generateBtn.disabled = false;
      this.loadingCard.style.display = 'none';
    }

    if (this.questions.length === 0) {
      this.questionCard.style.display = 'block';
      this.questionTextEl.innerText = 'Could not load quiz questions. Please try again.';
      this.optionsEl.innerHTML = '';
      return;
    }

    this.renderQuestion();
  }

  renderQuestion() {
    const q = this.questions[this.currentIndex];
    if (!q) return;

    this.answered = false;
    this.questionCard.style.display = 'block';
    this.summaryCard.style.display = 'none';
    this.feedbackEl.style.display = 'none';
    this.nextBtn.style.display = 'none';

    const total = this.questions.length;
    this.counterEl.innerText = `Question ${this.currentIndex + 1} of ${total}`;
    this.scoreEl.innerText = String(this.score);
    this.totalEl.innerText = String(total);
    this.progressFillEl.style.width = `${Math.round(((this.currentIndex) / total) * 100)}%`;

    if (this.sourceBadgeEl) {
      this.sourceBadgeEl.innerText = this.source === 'gemini' ? '✨ Gemini AI' : '📚 Smart Bank';
      this.sourceBadgeEl.className = `ai-quiz-source-badge ${this.source === 'gemini' ? 'ai' : 'local'}`;
    }

    this.categoryEl.innerText = q.category || 'Vocabulary';
    this.questionTextEl.innerText = q.question;

    const letters = ['A', 'B', 'C', 'D'];
    this.optionsEl.innerHTML = '';
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ai-quiz-option-btn';
      btn.innerHTML = `<span class="ai-quiz-option-letter">${letters[idx]}</span><span class="ai-quiz-option-text"></span>`;
      btn.querySelector('.ai-quiz-option-text').innerText = optText;
      btn.addEventListener('click', () => this.selectOption(idx));
      this.optionsEl.appendChild(btn);
    });
  }

  selectOption(selectedIndex) {
    if (this.answered) return;
    this.answered = true;

    const q = this.questions[this.currentIndex];
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) {
      this.score += 1;
      this.scoreEl.innerText = String(this.score);
    }

    const buttons = this.optionsEl.querySelectorAll('.ai-quiz-option-btn');
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correctIndex) {
        btn.classList.add('correct');
      } else if (idx === selectedIndex && !isCorrect) {
        btn.classList.add('wrong');
      }
    });

    this.feedbackEl.style.display = 'block';
    this.feedbackEl.className = `ai-quiz-feedback ${isCorrect ? 'correct' : 'wrong'}`;
    this.feedbackTitleEl.innerText = isCorrect ? '✅ Correct!' : `❌ Not quite — correct answer: "${q.options[q.correctIndex]}"`;
    this.feedbackDescEl.innerText = q.explanation || '';

    const total = this.questions.length;
    this.progressFillEl.style.width = `${Math.round(((this.currentIndex + 1) / total) * 100)}%`;

    this.nextBtn.innerText = this.currentIndex + 1 < total ? 'Next Question →' : 'View Results →';
    this.nextBtn.style.display = 'inline-flex';
  }

  nextQuestion() {
    if (this.currentIndex + 1 < this.questions.length) {
      this.currentIndex += 1;
      this.renderQuestion();
    } else {
      this.showSummary();
    }
  }

  showSummary() {
    this.questionCard.style.display = 'none';
    this.summaryCard.style.display = 'flex';

    const total = this.questions.length;
    const pct = total > 0 ? Math.round((this.score / total) * 100) : 0;

    this.summaryIconEl.innerText = pct >= 80 ? '🏆' : pct >= 60 ? '🎯' : '📘';
    this.summaryTitleEl.innerText = pct >= 80 ? 'Outstanding Vocabulary!' : pct >= 60 ? 'Solid Effort!' : 'Keep Practicing!';
    this.summaryStatsEl.innerText = `You scored ${this.score} out of ${total} (${pct}% accuracy)`;

    if (window.goalsManager && typeof window.goalsManager.addXP === 'function' && this.score > 0) {
      const xpEarned = this.score * 10;
      window.goalsManager.addXP(xpEarned, 'AI Vocabulary Quiz');
    } else if (window.app) {
      window.app.showToast(`Quiz complete! You scored ${this.score}/${total}.`, 'success');
    }
  }
}

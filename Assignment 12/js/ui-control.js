/**
 * @fileoverview UI Controls - Custom select dropdowns and number input handlers
 * Extracted from inline HTML for better organization
 */

/**
 * Initialize custom select dropdowns
 */
function initCustomSelects() {
  document.querySelectorAll('.custom-select').forEach(select => {
    const trigger = select.querySelector('.custom-select-trigger');
    const options = select.querySelectorAll('.custom-select-option');
    const hiddenInput = select.parentElement.querySelector('input[type="hidden"]');
    const textSpan = trigger.querySelector('.custom-select-text');
    const iconSpan = trigger.querySelector('.custom-select-icon');

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.custom-select.open').forEach(s => {
        if (s !== select) s.classList.remove('open');
      });
      select.classList.toggle('open');
    });

    options.forEach(option => {
      option.addEventListener('click', () => {
        const value = option.dataset.value;
        const icon = option.querySelector('i').outerHTML;
        const text = option.textContent.trim();

        select.dataset.value = value;
        if (hiddenInput) hiddenInput.value = value;
        textSpan.textContent = text;
        iconSpan.innerHTML = icon;

        options.forEach(o => o.classList.remove('selected'));
        option.classList.add('selected');
        select.classList.remove('open');
      });
    });
  });
}

/**
 * Initialize number input custom buttons
 */
function initNumberInputs() {
  document.querySelectorAll('.number-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const wrapper = btn.closest('.number-input-wrapper');
      const input = wrapper.querySelector('input[type="number"]');
      const min = parseInt(input.min) || 1;
      const max = parseInt(input.max) || 50;
      let value = parseInt(input.value) || min;

      if (btn.dataset.action === 'increment' && value < max) {
        input.value = value + 1;
      } else if (btn.dataset.action === 'decrement' && value > min) {
        input.value = value - 1;
      }
    });
  });
}

/**
 * Close dropdowns when clicking outside
 */
function initClickOutside() {
  document.addEventListener('click', () => {
    document.querySelectorAll('.custom-select.open').forEach(s => s.classList.remove('open'));
  });
}

// Initialize all UI controls when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initCustomSelects();
  initNumberInputs();
  initClickOutside();
});
export class UI {
  constructor() {
    this.setupForm = document.getElementById('quizOptions');
    this.container = document.getElementById('questionsContainer');
    this.correctAudio = new Audio('https://assets.mixkit.co/active_storage/sfx/2000/2000-84.wav');
    this.wrongAudio = new Audio('https://assets.mixkit.co/active_storage/sfx/2955/2955-84.wav');
  }

  showLoading() {
    this.setupForm.classList.add('hidden');
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="game-card loading-overlay">
        <div class="loading-spinner"></div>
        <p class="loading-text">Loading Assets...</p>
      </div>
    `;
  }

  showError(message, onRetry) {
    this.container.innerHTML = `
      <div class="game-card error-card">
        <div class="error-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <h2 class="error-title">Error</h2>
        <p class="error-message">${message}</p>
        <button class="btn-play" id="retryBtn">Try Again</button>
      </div>
    `;
    document.getElementById('retryBtn').addEventListener('click', onRetry);
  }

  renderQuestion(question, currentIndex, totalQuestions, score, timeLeft) {
    const progressPercent = ((currentIndex + 1) / totalQuestions) * 100;
    const isWarning = timeLeft <= 5 ? 'warning' : '';

    let answersHtml = '';
    question.allAnswers.forEach((answer, index) => {
      answersHtml += `
        <button class="answer-btn" data-answer="${answer}">
          <span class="answer-key">${index + 1}</span>
          <span class="answer-text">${answer}</span>
        </button>
      `;
    });

    this.container.innerHTML = `
      <section class="game-card question-card">
        <div class="xp-bar-container">
          <div class="xp-bar-header">
            <span class="xp-label">Question Track</span>
            <span class="xp-value">${currentIndex + 1}/${totalQuestions}</span>
          </div>
          <div class="xp-bar">
            <div class="xp-bar-fill" style="width: ${progressPercent}%"></div>
          </div>
        </div>

        <div class="stats-row">
          <div class="stat-badge category">
            <i class="fa-solid fa-layer-group"></i> ${question.category}
          </div>
          <div class="stat-badge difficulty ${question.difficulty}">
            ${question.difficulty}
          </div>
          <div class="stat-badge timer ${isWarning}">
            <i class="fa-solid fa-clock"></i> <span id="timerSeconds">${timeLeft}</span>s
          </div>
        </div>

        <h2 class="question-text">${question.questionText}</h2>

        <div class="answers-grid" id="answersGrid">
          ${answersHtml}
        </div>

        <p class="keyboard-hint">Press 1, 2, 3, or 4 on your keyboard to answer</p>

        <div class="score-panel">
          <div class="score-item">
            <div class="score-item-label">Current Score</div>
            <div class="score-item-value">${score}</div>
          </div>
        </div>
      </section>
    `;
  }

  updateTimerDisplay(seconds) {
    const timerElement = document.getElementById('timerSeconds');
    if (timerElement) {
      timerElement.textContent = seconds;
      const badge = timerElement.closest('.stat-badge.timer');
      if (seconds <= 5) {
        badge.classList.add('warning');
      } else {
        badge.classList.remove('warning');
      }
    }
  }

  showTimeUpMessage() {
    const grid = document.getElementById('answersGrid');
    if (grid) {
      const msg = document.createElement('div');
      msg.className = 'time-up-message';
      msg.innerHTML = '<i class="fa-solid fa-hourglass-end"></i> Time Is Up!';
      grid.before(msg);
    }
  }

  handleAnswerFeedback(userAnswer, correctAnswer) {
    this.disableAnswerButtons();
    const buttons = this.container.querySelectorAll('.answer-btn');
    
    buttons.forEach(btn => {
      const btnValue = btn.getAttribute('data-answer');
      if (btnValue === correctAnswer) {
        btn.classList.add('correct');
      } else if (btnValue === userAnswer) {
        btn.classList.add('wrong');
      }
    });

    if (userAnswer === correctAnswer) {
      this.playAudio(this.correctAudio);
    } else {
      this.playAudio(this.wrongAudio);
    }
  }

  disableAnswerButtons() {
    const buttons = this.container.querySelectorAll('.answer-btn');
    buttons.forEach(btn => btn.classList.add('disabled'));
  }

  playAudio(audio) {
    audio.pause();
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }

  renderResults(score, total, onRestart) {
    const percentage = Math.round((score / total) * 100);
    this.container.innerHTML = `
      <section class="game-card results-card">
        <div class="results-trophy"><i class="fa-solid fa-trophy" style="color: var(--neon-yellow);"></i></div>
        <h2 class="results-title">Quiz Complete</h2>
        <div class="results-score-display">${score} / ${total}</div>
        <p class="results-percentage">Accuracy Rate: ${percentage}%</p>
        
        <div class="action-buttons">
          <button class="btn-restart" id="restartBtn">
            <i class="fa-solid fa-rotate-right"></i> Play Again
          </button>
        </div>
      </section>
    `;
    document.getElementById('restartBtn').addEventListener('click', onRestart);
  }

  resetView() {
    this.container.innerHTML = '';
    this.container.classList.add('hidden');
    this.setupForm.classList.remove('hidden');
  }
}
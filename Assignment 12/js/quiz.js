import Question from './question.js';

export default class Quiz {
  constructor(category, difficulty, numberOfQuestions, playerName) {
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = parseInt(numberOfQuestions);
    this.playerName = playerName || 'Player';
    this.score = 0;
    this.questions = [];
    this.currentQuestionIndex = 0;
  }

  async getQuestions() {
    const url = this.buildApiUrl();
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch trivia questions');
    }
    const data = await response.json();
    if (data.response_code !== 0) {
      throw new Error('No results found for this selection');
    }
    this.questions = data.results.map(qData => new Question(qData));
    return this.questions;
  }

  buildApiUrl() {
    const baseUrl = 'https://opentdb.com/api.php';
    const params = new URLSearchParams({
      amount: this.numberOfQuestions,
      difficulty: this.difficulty
    });
    if (this.category) {
      params.append('category', this.category);
    }
    return `${baseUrl}?${params.toString()}`;
  }

  incrementScore() {
    this.score++;
  }

  getCurrentQuestion() {
    if (this.currentQuestionIndex < 0 || this.currentQuestionIndex >= this.questions.length) {
      return null;
    }
    return this.questions[this.currentQuestionIndex];
  }

  nextQuestion() {
    this.currentQuestionIndex++;
    return !this.isComplete();
  }

  isComplete() {
    return this.currentQuestionIndex >= this.questions.length;
  }

  getScorePercentage() {
    return Math.round((this.score / this.numberOfQuestions) * 100);
  }

  saveHighScore() {
    const scores = this.getHighScores();
    const newScore = {
      name: this.playerName,
      score: this.score,
      total: this.numberOfQuestions,
      percentage: this.getScorePercentage(),
      difficulty: this.difficulty,
      date: new Date().toLocaleDateString()
    };
    scores.push(newScore);
    scores.sort((a, b) => b.percentage - a.percentage);
    localStorage.setItem('quizHighScores', JSON.stringify(scores.slice(0, 10)));
  }

  getHighScores() {
    try {
      const stored = localStorage.getItem('quizHighScores');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  }

  isHighScore() {
    const scores = this.getHighScores();
    if (scores.length < 10) return true;
    const lowestScore = scores[scores.length - 1].percentage;
    return this.getScorePercentage() > lowestScore;
  }

  endQuiz() {
    const percentage = this.getScorePercentage();
    if (this.isHighScore()) {
      this.saveHighScore();
    }
    const highScores = this.getHighScores();
    
    let rowsHtml = '';
    highScores.forEach((hs, index) => {
      let medalClass = '';
      if (index === 0) medalClass = 'gold';
      else if (index === 1) medalClass = 'silver';
      else if (index === 2) medalClass = 'bronze';

      rowsHtml += `
        <li class="leaderboard-item ${medalClass}">
          <span class="leaderboard-rank">#${index + 1}</span>
          <span class="leaderboard-name">${hs.name} (${hs.difficulty})</span>
          <span class="leaderboard-score">${hs.score}/${hs.total}</span>
        </li>
      `;
    });

    return `
      <section class="game-card results-card">
        <div class="results-trophy"><i class="fa-solid fa-trophy" style="color: var(--neon-yellow);"></i></div>
        <h2 class="results-title">Quiz Complete</h2>
        <div class="results-score-display">${this.score} / ${this.numberOfQuestions}</div>
        <p class="results-percentage">Accuracy Rate: ${percentage}%</p>
        
        <div class="leaderboard">
          <h3 class="leaderboard-title"><i class="fa-solid fa-crown"></i> High Scores</h3>
          <ul class="leaderboard-list">
            ${rowsHtml}
          </ul>
        </div>

        <div class="action-buttons">
          <button class="btn-restart" id="restartBtn">
            <i class="fa-solid fa-rotate-right"></i> Play Again
          </button>
        </div>
      </section>
    `;
  }
}
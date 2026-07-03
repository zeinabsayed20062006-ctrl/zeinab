/**
 * ============================================
 * MAIN ENTRY POINT (index.js)
 * ============================================
 * 
 * This file is the starting point of your application.
 * It handles:
 * - Getting DOM elements
 * - Form validation
 * - Starting the quiz
 * - Loading/error states
 * 
 * DOM ELEMENTS TO GET:
 * - quizOptionsForm: #quizOptions
 * - playerNameInput: #playerName
 * - categoryInput: #categoryMenu
 * - difficultyOptions: #difficultyOptions
 * - questionsNumber: #questionsNumber
 * - startQuizBtn: #startQuiz
 * - questionsContainer: .questions-container
 * 
 * FUNCTIONS TO IMPLEMENT:
 * - showLoading() - Display loading spinner
 * - hideLoading() - Remove loading spinner
 * - showError(message) - Display error card
 * - validateForm() - Check if form is valid
 * - showFormError(message) - Show error on form
 * - resetToStart() - Reset to initial state
 * - startQuiz() - Main function to start quiz
 */



// ============================================
// TODO: Get DOM Element References
// ============================================
// Use document.getElementById() and document.querySelector()


// ============================================
// TODO: Create variable to store current quiz
// ============================================
// let currentQuiz = null;


// ============================================
// TODO: Create showLoading() function
// ============================================
// Set questionsContainer.innerHTML to loading HTML
// See index.html for the HTML structure


// ============================================
// TODO: Create hideLoading() function
// ============================================
// Find and remove the loading overlay


// ============================================
// TODO: Create showError(message) function
// ============================================
// Set questionsContainer.innerHTML to error HTML
// Include the message parameter in the display
// Add click listener to retry button that calls resetToStart()


// ============================================
// TODO: Create validateForm() function
// ============================================
// Return object: { isValid: boolean, error: string | null }
// Check:
// 1. questionsNumber has a value
// 2. Value is >= 1 (minimum questions)
// 3. Value is <= 50 (maximum questions)


// ============================================
// TODO: Create showFormError(message) function
// ============================================
// Create error div with class 'form-error'
// Insert before the start button
// Remove after 3 seconds with fade effect


// ============================================
// TODO: Create resetToStart() function
// ============================================
// 1. Clear questionsContainer
// 2. Reset form values
// 3. Show the form (remove 'hidden' class)
// 4. Set currentQuiz = null


// ============================================
// TODO: Create async startQuiz() function
// ============================================
// This is the main function, called when Start button is clicked
//
// Steps:
// 1. Validate the form
// 2. If not valid, show error and return
// 3. Get form values:
//    - playerName (use 'Player' if empty)
//    - category
//    - difficulty
//    - numberOfQuestions
// 4. Create new Quiz instance
// 5. Hide the form (add 'hidden' class)
// 6. Show loading spinner
// 7. Try to fetch questions:
//    - await currentQuiz.getQuestions()
//    - Hide loading
//    - Check if questions exist
//    - Create first Question and display it
// 8. Catch any errors:
//    - Hide loading
//    - Show error message


// ============================================
// TODO: Add Event Listeners
// ============================================
// 1. startQuizBtn click -> call startQuiz()
// 2. questionsNumber keydown -> if Enter, call startQuiz()
import Quiz from './quiz.js';

const quizOptionsForm = document.getElementById('quizOptions');
const playerNameInput = document.getElementById('playerName');
const categoryInput = document.getElementById('categoryMenu');
const difficultyOptions = document.getElementById('difficultyOptions');
const questionsNumber = document.getElementById('questionsNumber');
const startQuizBtn = document.getElementById('startQuiz');
const questionsContainer = document.getElementById('questionsContainer');

let currentQuiz = null;
let timerInterval = null;
let timerSecondsLeft = 15;
let isTransitioning = false;

const correctAudio = new Audio('https://assets.mixkit.co/active_storage/sfx/2000/2000-84.wav');
const wrongAudio = new Audio('https://assets.mixkit.co/active_storage/sfx/2955/2955-84.wav');

function showLoading() {
  quizOptionsForm.classList.add('hidden');
  questionsContainer.classList.remove('hidden');
  questionsContainer.innerHTML = `
    <div class="game-card loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Assets...</p>
    </div>
  `;
}

function hideLoading() {
  const loadingOverlay = questionsContainer.querySelector('.loading-overlay');
  if (loadingOverlay) {
    loadingOverlay.remove();
  }
}

function showError(message) {
  questionsContainer.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
      <h2 class="error-title">Error</h2>
      <p class="error-message">${message}</p>
      <button class="btn-play" id="retryBtn">Try Again</button>
    </div>
  `;
  document.getElementById('retryBtn').addEventListener('click', resetToStart);
}

function validateForm() {
  const value = parseInt(questionsNumber.value);
  if (!questionsNumber.value || isNaN(value) || value < 1 || value > 50) {
    return { isValid: false, error: 'Please enter a number between 1 and 50' };
  }
  return { isValid: true, error: null };
}

function showFormError(message) {
  const existingError = quizOptionsForm.querySelector('.form-error');
  if (existingError) existingError.remove();

  const errorDiv = document.createElement('div');
  errorDiv.className = 'form-error';
  errorDiv.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;
  startQuizBtn.before(errorDiv);

  setTimeout(() => {
    errorDiv.style.opacity = '0';
    errorDiv.style.transition = 'opacity 0.5s ease';
    setTimeout(() => errorDiv.remove(), 500);
  }, 3000);
}

function resetToStart() {
  stopTimer();
  questionsContainer.innerHTML = '';
  questionsContainer.classList.add('hidden');
  quizOptionsForm.classList.remove('hidden');
  quizOptionsForm.reset();
  
  const catSelect = document.getElementById('categorySelect');
  if (catSelect) {
    catSelect.dataset.value = '';
    catSelect.querySelector('.custom-select-text').textContent = 'Random Category';
    catSelect.querySelector('.custom-select-icon').innerHTML = '<i class="fa-solid fa-shuffle"></i>';
    catSelect.querySelectorAll('.custom-select-option').forEach(o => o.classList.remove('selected'));
  }

  const diffSelect = document.getElementById('difficultySelect');
  if (diffSelect) {
    diffSelect.dataset.value = 'easy';
    diffSelect.querySelector('.custom-select-text').textContent = 'Easy Mode';
    diffSelect.querySelector('.custom-select-icon').innerHTML = '<i class="fa-solid fa-face-smile"></i>';
    diffSelect.querySelectorAll('.custom-select-option').forEach(o => {
      o.classList.remove('selected');
      if (o.dataset.value === 'easy') o.classList.add('selected');
    });
  }

  categoryInput.value = '';
  difficultyOptions.value = 'easy';
  questionsNumber.value = '10';
  currentQuiz = null;
  isTransitioning = false;
}

async function startQuiz() {
  const validation = validateForm();
  if (!validation.isValid) {
    showFormError(validation.error);
    return;
  }

  const name = playerNameInput.value.trim();
  const category = categoryInput.value;
  const difficulty = difficultyOptions.value;
  const amount = questionsNumber.value;

  currentQuiz = new Quiz(category, difficulty, amount, name);
  showLoading();

  try {
    await currentQuiz.getQuestions();
    hideLoading();
    displayCurrentQuestion();
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}

function displayCurrentQuestion() {
  isTransitioning = false;
  timerSecondsLeft = 15;
  const question = currentQuiz.getCurrentQuestion();
  
  questionsContainer.innerHTML = question.render(
    currentQuiz.currentQuestionIndex,
    currentQuiz.questions.length,
    currentQuiz.score,
    timerSecondsLeft
  );

  setupAnswerListeners();
  startTimer();
}

function startTimer() {
  stopTimer();
  timerInterval = setInterval(() => {
    timerSecondsLeft--;
    updateTimerUI();

    if (timerSecondsLeft <= 0) {
      handleTimeUp();
    }
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateTimerUI() {
  const timerSpan = document.getElementById('timerSeconds');
  if (timerSpan) {
    timerSpan.textContent = timerSecondsLeft;
    const badge = timerSpan.closest('.stat-badge.timer');
    if (timerSecondsLeft <= 5) {
      badge.classList.add('warning');
    } else {
      badge.classList.remove('warning');
    }
  }
}

function handleTimeUp() {
  if (isTransitioning) return;
  isTransitioning = true;
  stopTimer();

  const grid = document.getElementById('answersGrid');
  if (grid) {
    const msg = document.createElement('div');
    msg.className = 'time-up-message';
    msg.innerHTML = '<i class="fa-solid fa-hourglass-end"></i> Time Is Up!';
    grid.before(msg);
  }

  disableButtons();
  revealCorrectAnswer();
  proceedToNext();
}

function setupAnswerListeners() {
  const buttons = questionsContainer.querySelectorAll('.answer-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const selected = e.currentTarget.getAttribute('data-answer');
      handleAnswerSelection(selected, e.currentTarget);
    });
  });
}

function handleAnswerSelection(selectedAnswer, clickedButton) {
  if (isTransitioning) return;
  isTransitioning = true;
  stopTimer();
  disableButtons();

  const currentQuestion = currentQuiz.getCurrentQuestion();
  const isCorrect = currentQuestion.checkAnswer(selectedAnswer);

  if (isCorrect) {
    clickedButton.classList.add('correct');
    currentQuiz.incrementScore();
    playSound(correctAudio);
  } else {
    clickedButton.classList.add('wrong');
    revealCorrectAnswer();
    playSound(wrongAudio);
  }

  proceedToNext();
}

function revealCorrectAnswer() {
  const currentQuestion = currentQuiz.getCurrentQuestion();
  const buttons = questionsContainer.querySelectorAll('.answer-btn');
  buttons.forEach(btn => {
    if (btn.getAttribute('data-answer') === currentQuestion.correctAnswer) {
      btn.classList.add('correct-reveal');
    }
  });
}

function disableButtons() {
  const buttons = questionsContainer.querySelectorAll('.answer-btn');
  buttons.forEach(btn => btn.classList.add('disabled'));
}

function playSound(audio) {
  audio.pause();
  audio.currentTime = 0;
  audio.play().catch(() => {});
}

function proceedToNext() {
  setTimeout(() => {
    const card = questionsContainer.querySelector('.question-card');
    if (card) card.classList.add('exit');

    setTimeout(() => {
      if (currentQuiz.nextQuestion()) {
        displayCurrentQuestion();
      } else {
        questionsContainer.innerHTML = currentQuiz.endQuiz();
        document.getElementById('restartBtn').addEventListener('click', resetToStart);
      }
    }, 400);
  }, 2000);
}

function handleKeyboard(e) {
  if (!currentQuiz || isTransitioning) return;
  const key = e.key;
  if (['1', '2', '3', '4'].includes(key)) {
    const index = parseInt(key) - 1;
    const buttons = questionsContainer.querySelectorAll('.answer-btn');
    if (buttons[index] && !buttons[index].classList.contains('disabled')) {
      handleAnswerSelection(buttons[index].getAttribute('data-answer'), buttons[index]);
    }
  }
}

startQuizBtn.addEventListener('click', startQuiz);
questionsNumber.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    startQuiz();
  }
});
window.addEventListener('keydown', handleKeyboard);
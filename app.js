import { quizQuestions } from './questions.js';

// ==========================================================================
// 1. APPLICATION DEFAULT STATE & CONSTANTS
// ==========================================================================

const DEFAULT_STATE = {
  username: "Explorer",
  coins: 100,
  unlockedThemes: ["cyberpunk", "light"],
  currentTheme: "cyberpunk",
  history: [],
  leaderboard: [
    { username: "Alex", category: "Programming", score: "9/10", accuracy: 90, time: "0:45", date: "2026-06-12", points: 850 },
    { username: "John", category: "Science", score: "9/10", accuracy: 90, time: "1:02", date: "2026-06-14", points: 810 },
    { username: "Kavina", category: "General Knowledge", score: "8/10", accuracy: 80, time: "0:50", date: "2026-06-15", points: 720 },
    { username: "Siddharth", category: "History", score: "8/10", accuracy: 80, time: "1:15", date: "2026-06-13", points: 680 },
    { username: "Maria", category: "Programming", score: "7/10", accuracy: 70, time: "0:58", date: "2026-06-11", points: 590 }
  ],
  badges: [],
  soundEnabled: true,
  timerEnabled: true,
  livesEnabled: true,
  dailyLastPlayed: "" // Track last date Daily Challenge was completed
};

// Application State Instance
let state = { ...DEFAULT_STATE };

// Active Quiz Context State
let activeQuiz = {
  categoryKey: "",
  difficulty: "easy",
  questions: [],
  currentIndex: 0,
  answers: [], // Array of { questionId, chosenIndex, isCorrect, timeTaken }
  score: 0,
  streak: 0,
  maxStreak: 0,
  lives: 3,
  secondsLeft: 30,
  timerInterval: null,
  questionStartTime: null,
  quizStartTime: null,
  bookmarkedQuestions: [], // List of question IDs
  isPaused: false,
  hintsUsed: 0,
  isDailyChallenge: false,
  dragItemsOrder: [], // Temp container for ordering/matching state
  activeMatchedPairs: {} // Temp container for matched keys
};

// Custom Themes Specs
const THEMES = [
  { id: "cyberpunk", name: "Cyberpunk Neon", desc: "Vibrant pink & neon cyan", cost: 0, colors: ["#ff007f", "#00f2fe"] },
  { id: "purple", name: "Purple Nebula", desc: "Mysterious violet & magenta", cost: 50, colors: ["#9333ea", "#ec4899"] },
  { id: "emerald", name: "Emerald Oasis", desc: "Deep forest & mint green", cost: 50, colors: ["#0ea5e9", "#10b981"] },
  { id: "sunset", name: "Sunset Glow", desc: "Cozy warm orange & gold", cost: 50, colors: ["#f97316", "#eab308"] },
  { id: "light", name: "Light Mode", desc: "Clean, high-contrast slate", cost: 0, colors: ["#3b82f6", "#ec4899"] }
];

// Badge Metadata
const BADGES = [
  { id: "perfect_score", name: "🥇 Perfect Score", desc: "Score 100% on any quiz", icon: "fa-crown" },
  { id: "speed_genius", name: "⚡ Speed Genius", desc: "Average time under 6s per question", icon: "fa-bolt-lightning" },
  { id: "streak_master", name: "🔥 Streak Master", desc: "Reach a 5x correct answer streak", icon: "fa-fire" },
  { id: "quiz_master", name: "🧠 Quiz Master", desc: "Complete 10 total quizzes", icon: "fa-brain" },
  { id: "coin_hoarder", name: "💰 Coin Hoarder", desc: "Amass 300 or more coins", icon: "fa-piggy-bank" },
  { id: "hardcore", name: "💀 Hardcore", desc: "Pass a Hard difficulty quiz with all lives intact", icon: "fa-skull" }
];

// Web Audio API Synthesizer Context
let audioCtx = null;

// ==========================================================================
// 2. SYNTHESIZED SOUND EFFECTS ENGINE
// ==========================================================================

function playSynthSound(type) {
  if (!state.soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    // Resume context if suspended (browser security autoplays lock)
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    if (type === 'click') {
      // Short subtle tick
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } 
    else if (type === 'correct') {
      // Arpeggio C Major chord (C4, E4, G4, C5)
      const freqs = [261.63, 329.63, 392.00, 523.25];
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqs[0], now);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      
      osc.start(now);
      
      freqs.forEach((freq, idx) => {
        if (idx > 0) {
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        }
      });
      osc.stop(now + 0.45);
    } 
    else if (type === 'wrong') {
      // Low discordant slide down buzzer
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(80, now + 0.35);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      
      osc.start(now);
      osc.stop(now + 0.35);
    } 
    else if (type === 'warning') {
      // Alert chime (double high pulse)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now + 0.15);
      gain2.gain.setValueAtTime(0.15, now + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      
      osc.start(now);
      osc.stop(now + 0.1);
      osc2.start(now + 0.15);
      osc2.stop(now + 0.28);
    }
    else if (type === 'complete') {
      // Grand victory chime
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(261.63, now); // C4
      osc.frequency.setValueAtTime(329.63, now + 0.1); // E4
      osc.frequency.setValueAtTime(392.00, now + 0.2); // G4
      osc.frequency.setValueAtTime(523.25, now + 0.3); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.4); // E5
      
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      
      osc.start(now);
      osc.stop(now + 0.85);
    }
    else if (type === 'tick') {
      // Digital timer tick
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.04);
    }
  } catch (err) {
    console.error("Sound Synth Audio Error:", err);
  }
}

// Play custom sound tone for Audio questions
function playFrequencyClue(pattern) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    const now = audioCtx.currentTime;
    
    if (pattern === 'ascending') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 1.2);
      
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
      
      osc.start(now);
      osc.stop(now + 1.2);
    }
    else if (pattern === 'major') {
      // Plays C major triad note sequence
      const notes = [261.63, 329.63, 392.00]; // C, E, G
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.2);
        gain.gain.setValueAtTime(0.12, now + idx * 0.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.2 + 0.8);
        osc.start(now + idx * 0.2);
        osc.stop(now + idx * 0.2 + 0.8);
      });
    }
    else if (pattern === 'doubleTime') {
      // 4 clicks in quick succession
      for (let i = 0; i < 6; i++) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now + i * 0.25);
        gain.gain.setValueAtTime(0.08, now + i * 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.25 + 0.1);
        osc.start(now + i * 0.25);
        osc.stop(now + i * 0.25 + 0.1);
      }
    }
    else if (pattern === 'octave') {
      // C4 then C5
      const notes = [261.63, 523.25];
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.4);
        gain.gain.setValueAtTime(0.15, now + idx * 0.4);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.4 + 0.7);
        osc.start(now + idx * 0.4);
        osc.stop(now + idx * 0.4 + 0.7);
      });
    }
  } catch (err) {
    console.error("Frequency Clue Playback Error:", err);
  }
}

// ==========================================================================
// 3. PERSISTENT STORAGE MANAGEMENT
// ==========================================================================

function loadStateFromStorage() {
  const stored = localStorage.getItem('mindpulse_gamestate');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      // Merge keys to ensure compatibility with schema updates
      state = { ...DEFAULT_STATE, ...parsed };
    } catch (e) {
      state = { ...DEFAULT_STATE };
    }
  } else {
    state = { ...DEFAULT_STATE };
  }
  
  // Apply theme on start
  applyTheme(state.currentTheme);
}

function saveStateToStorage() {
  localStorage.setItem('mindpulse_gamestate', JSON.stringify(state));
  updateHeaderStats();
}

function applyTheme(themeId) {
  document.documentElement.setAttribute('data-theme', themeId);
  state.currentTheme = themeId;
  
  // Update UI setting checkbox icons/classes if settings view loaded
  const buttons = document.querySelectorAll('.theme-selector-btn');
  buttons.forEach(btn => {
    if (btn.getAttribute('data-theme') === themeId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Toggle quick-theme button icon based on Light vs Dark themes
  const toggleBtn = document.getElementById('theme-quick-toggle');
  if (toggleBtn) {
    if (themeId === 'light') {
      toggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    } else {
      toggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }
  }
}

// ==========================================================================
// 4. SCREEN NAVIGATION ROUTER
// ==========================================================================

function navigateToScreen(screenId) {
  // Clear any existing active classes
  document.querySelectorAll('.app-screen').forEach(scr => {
    scr.classList.remove('active');
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
  });

  // Activate target screen
  const targetScreen = document.getElementById(screenId);
  if (targetScreen) {
    targetScreen.classList.add('active');
  }

  // Activate matching menu item
  const menuBtn = document.querySelector(`.nav-link[data-screen="${screenId}"]`);
  if (menuBtn) {
    menuBtn.classList.add('active');
  }

  // Mobile navigation drawer toggle close on click
  const sidebar = document.getElementById('app-sidebar');
  if (sidebar) {
    sidebar.classList.remove('drawer-open');
  }

  // Special triggers per page load
  if (screenId === 'screen-dashboard') {
    renderDashboardCharts();
    renderAchievementsShowcase();
  } else if (screenId === 'screen-leaderboard') {
    renderLeaderboardList("all");
  } else if (screenId === 'screen-history') {
    renderQuizHistoryList();
  } else if (screenId === 'screen-settings') {
    populateSettingsView();
  } else if (screenId === 'screen-home') {
    checkDailyChallengeWidget();
  }

  playSynthSound('click');
}

// ==========================================================================
// 5. HOMEPAGE & DAILY CHALLENGE LOADER
// ==========================================================================

function populateCategoryGrid() {
  const container = document.getElementById('categories-grid');
  if (!container) return;
  container.innerHTML = "";

  // Dynamic loops over questions.js object keys
  Object.keys(quizQuestions).forEach(key => {
    const cat = quizQuestions[key];
    
    // Count questions across all levels
    const totalQCount = (cat.easy?.length || 0) + (cat.medium?.length || 0) + (cat.hard?.length || 0);

    const card = document.createElement('div');
    card.className = "category-card glass-card";
    card.setAttribute('style', `--card-color: ${cat.color};`);
    card.setAttribute('data-category', key);

    card.innerHTML = `
      <div class="category-icon">
        <i class="fa-solid ${cat.icon}"></i>
      </div>
      <h4>${cat.name}</h4>
      <p>Test your knowledge in this subject and sharpen your intellect.</p>
      <div class="category-meta">
        <span><i class="fa-solid fa-layer-group"></i> ${totalQCount} Questions</span>
        <span><i class="fa-solid fa-coins text-gold"></i> +10 / Q</span>
      </div>
    `;

    card.addEventListener('click', () => {
      // Read current difficulty
      const diffVal = document.querySelector('input[name="difficulty"]:checked').value;
      startQuizSession(key, diffVal);
    });

    container.appendChild(card);
  });
}

function checkDailyChallengeWidget() {
  const widget = document.getElementById('daily-challenge-widget');
  if (!widget) return;

  const todayStr = new Date().toDateString();
  if (state.dailyLastPlayed === todayStr) {
    // Already played today, fade out or change label
    widget.style.borderLeftColor = "var(--text-muted)";
    widget.style.background = "rgba(0,0,0,0.1)";
    widget.querySelector('h3').textContent = "Daily Challenge Completed!";
    widget.querySelector('p').innerHTML = "You've earned today's <strong>100 coin booster</strong>. Come back tomorrow!";
    const playBtn = document.getElementById('start-daily-btn');
    if (playBtn) {
      playBtn.disabled = true;
      playBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Finished';
    }
  } else {
    // Open challenge
    widget.style.borderLeftColor = "var(--accent-color)";
    widget.style.background = "linear-gradient(90deg, rgba(255, 215, 0, 0.08) 0%, var(--glass-bg) 100%)";
    widget.querySelector('h3').textContent = "Today's Brain Booster";
    widget.querySelector('p').innerHTML = "Complete a random 10-question mixed quiz. <strong>Reward: 100 bonus coins!</strong>";
    const playBtn = document.getElementById('start-daily-btn');
    if (playBtn) {
      playBtn.disabled = false;
      playBtn.innerHTML = '<i class="fa-solid fa-play"></i> Play Challenge';
    }
  }
}

// Generate mixed questions from across database for Daily Challenge
function getDailyChallengeQuestions() {
  const allQs = [];
  Object.keys(quizQuestions).forEach(catKey => {
    const cat = quizQuestions[catKey];
    ['easy', 'medium', 'hard'].forEach(diff => {
      if (cat[diff]) {
        cat[diff].forEach(q => {
          allQs.push({ ...q, categoryKey: catKey, difficulty: diff });
        });
      }
    });
  });

  // Shuffle and pick 10
  shuffleArray(allQs);
  return allQs.slice(0, 10);
}

// Helper: Fisher-Yates array shuffling
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

// ==========================================================================
// 6. ACTIVE QUIZ SESSION CONTROLLER
// ==========================================================================

function startQuizSession(categoryKey, difficulty, isDaily = false) {
  // Clear any existing active timers
  if (activeQuiz.timerInterval) {
    clearInterval(activeQuiz.timerInterval);
  }

  // Set activeQuiz context
  activeQuiz.categoryKey = categoryKey;
  activeQuiz.difficulty = difficulty;
  activeQuiz.currentIndex = 0;
  activeQuiz.answers = [];
  activeQuiz.score = 0;
  activeQuiz.streak = 0;
  activeQuiz.maxStreak = 0;
  activeQuiz.lives = 3;
  activeQuiz.isPaused = false;
  activeQuiz.hintsUsed = 0;
  activeQuiz.isDailyChallenge = isDaily;
  activeQuiz.quizStartTime = new Date();

  // Load questions
  if (isDaily) {
    activeQuiz.questions = getDailyChallengeQuestions();
    activeQuiz.categoryKey = "mixed";
  } else {
    const catData = quizQuestions[categoryKey];
    const pool = catData[difficulty] || [];
    
    if (pool.length === 0) {
      alert("No questions found in this category / difficulty combination.");
      return;
    }
    
    // Shuffle copy of questions
    activeQuiz.questions = JSON.parse(JSON.stringify(pool));
    shuffleArray(activeQuiz.questions);
  }

  // UI display toggles
  document.getElementById('header-streak').textContent = "0";
  document.getElementById('streak-badge').style.display = "none";
  document.getElementById('streak-combo-panel').style.display = "none";

  if (state.livesEnabled) {
    document.getElementById('lives-badge').style.display = "flex";
    renderHeartsUI();
  } else {
    document.getElementById('lives-badge').style.display = "none";
  }

  // Render first question
  navigateToScreen('screen-quiz');
  renderActiveQuestion();
}

function renderHeartsUI() {
  const container = document.getElementById('lives-hearts-container');
  if (!container) return;
  container.innerHTML = "";

  for (let i = 0; i < 3; i++) {
    const heart = document.createElement('i');
    if (i < activeQuiz.lives) {
      heart.className = "fa-solid fa-heart lives-heart";
    } else {
      heart.className = "fa-solid fa-heart-crack lives-heart cracked";
    }
    container.appendChild(heart);
  }
}

function renderActiveQuestion() {
  const qCard = document.getElementById('question-card');
  qCard.classList.remove('shake-animation');
  
  const q = activeQuiz.questions[activeQuiz.currentIndex];
  activeQuiz.questionStartTime = new Date();

  // Reset progress bar elements
  const currentNum = activeQuiz.currentIndex + 1;
  const totalCount = activeQuiz.questions.length;
  document.getElementById('quiz-question-number').textContent = `Question ${currentNum} of ${totalCount}`;
  
  const progressPercent = (currentNum / totalCount) * 100;
  document.getElementById('progress-bar-fill').style.width = `${progressPercent}%`;

  // Set category text
  const catName = activeQuiz.isDailyChallenge ? "🧠 Mixed Daily Challenge" : quizQuestions[activeQuiz.categoryKey].name;
  document.getElementById('quiz-category-title').textContent = catName;

  // Set badges
  document.getElementById('q-badge-category').textContent = q.type === 'matching' ? "Matching Puzzle" : (q.type === 'ordering' ? "Ordering Puzzle" : activeQuiz.difficulty);
  document.getElementById('q-badge-difficulty').textContent = activeQuiz.difficulty;

  // Set question text
  document.getElementById('question-text').textContent = q.question;

  // Reset buttons
  document.getElementById('next-question-btn').disabled = true;
  document.getElementById('hint-btn').disabled = false;
  document.getElementById('explanation-box').style.display = "none";

  // Hide bookmark fill or empty based on state
  updateBookmarkButtonUI(q.id);

  // Setup specialized content containers
  document.getElementById('audio-question-container').style.display = "none";
  document.getElementById('drag-match-container').style.display = "none";
  document.getElementById('drag-order-container').style.display = "none";
  document.getElementById('options-list').style.display = "none";

  if (q.type === 'audio_guess') {
    // Audio question
    document.getElementById('audio-question-container').style.display = "block";
    document.getElementById('options-list').style.display = "flex";
    
    // Play button hookup
    const playBtn = document.getElementById('play-quiz-audio-btn');
    // Clear old event listeners
    const clone = playBtn.cloneNode(true);
    playBtn.parentNode.replaceChild(clone, playBtn);
    clone.addEventListener('click', () => {
      playFrequencyClue(q.audioPattern);
    });

    renderStandardOptions(q);
    // Play once automatically on load with brief delay
    setTimeout(() => {
      playFrequencyClue(q.audioPattern);
    }, 600);
  }
  else if (q.type === 'matching') {
    // Drag and drop match
    document.getElementById('drag-match-container').style.display = "block";
    setupMatchingPuzzle(q);
  }
  else if (q.type === 'ordering') {
    // Chronological order
    document.getElementById('drag-order-container').style.display = "block";
    setupOrderingPuzzle(q);
  }
  else {
    // Standard option card
    document.getElementById('options-list').style.display = "flex";
    renderStandardOptions(q);
  }

  // Populate side matrix grid numbers
  renderMatrixGrid();

  // Start question timer
  startQuestionTimer();
}

function updateBookmarkButtonUI(questionId) {
  const btn = document.getElementById('quiz-bookmark-btn');
  if (!btn) return;
  
  if (activeQuiz.bookmarkedQuestions.includes(questionId)) {
    btn.innerHTML = '<i class="fa-solid fa-bookmark text-gold"></i>';
  } else {
    btn.innerHTML = '<i class="fa-regular fa-bookmark"></i>';
  }
}

// --------------------------------------------------------------------------
// TIMER LOADER
// --------------------------------------------------------------------------
function startQuestionTimer() {
  if (activeQuiz.timerInterval) {
    clearInterval(activeQuiz.timerInterval);
  }

  if (!state.timerEnabled) {
    document.getElementById('timer-text').textContent = "∞";
    document.getElementById('timer-progress').style.strokeDashoffset = "0";
    return;
  }

  // 30 seconds per question
  activeQuiz.secondsLeft = 30;
  updateTimerUI();

  activeQuiz.timerInterval = setInterval(() => {
    if (activeQuiz.isPaused) return;

    activeQuiz.secondsLeft--;
    updateTimerUI();

    if (activeQuiz.secondsLeft <= 5 && activeQuiz.secondsLeft > 0) {
      playSynthSound('warning');
    }

    if (activeQuiz.secondsLeft <= 0) {
      clearInterval(activeQuiz.timerInterval);
      // Auto-submit missed question
      handleAnswerSubmission(-1); // -1 is timeout
    }
  }, 1000);
}

function updateTimerUI() {
  const timerText = document.getElementById('timer-text');
  const timerProgress = document.getElementById('timer-progress');
  if (!timerText || !timerProgress) return;

  // Format MM:SS
  const sec = activeQuiz.secondsLeft;
  const formatted = sec < 10 ? `00:0${sec}` : `00:${sec}`;
  timerText.textContent = formatted;

  // Calculate stroke offset: 283 is full stroke
  const offset = 283 - (sec / 30) * 283;
  timerProgress.style.strokeDashoffset = offset;

  // Color warning state
  if (sec <= 10) {
    timerProgress.classList.add('warning');
    playSynthSound('tick');
  } else {
    timerProgress.classList.remove('warning');
  }
}

// --------------------------------------------------------------------------
// STANDARD OPTIONS RENDERER
// --------------------------------------------------------------------------
function renderStandardOptions(q) {
  const container = document.getElementById('options-list');
  container.innerHTML = "";

  q.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = "option-btn";
    btn.innerHTML = `
      <span class="option-letter">${String.fromCharCode(65 + idx)}</span>
      <span class="option-text">${opt}</span>
    `;

    btn.addEventListener('click', () => {
      // Only allow action if answer hasn't been submitted yet
      if (document.getElementById('next-question-btn').disabled === false) return;
      handleAnswerSubmission(idx);
    });

    container.appendChild(btn);
  });
}

// --------------------------------------------------------------------------
// DRAG & DROP PUZZLE: MATCHING
// --------------------------------------------------------------------------
function setupMatchingPuzzle(q) {
  const sourcesContainer = document.getElementById('match-items-source');
  const targetsContainer = document.getElementById('match-items-targets');
  sourcesContainer.innerHTML = "";
  targetsContainer.innerHTML = "";

  activeQuiz.dragItemsOrder = [];
  activeQuiz.activeMatchedPairs = {};

  // Shuffle source keys
  const shuffledKeys = q.pairs.map(p => p.item);
  shuffleArray(shuffledKeys);

  // Render source items as draggables
  shuffledKeys.forEach(item => {
    const div = document.createElement('div');
    div.className = "draggable-item";
    div.draggable = true;
    div.id = `drag-${item.replace(/\s+/g, '')}`;
    div.textContent = item;
    div.setAttribute('data-value', item);

    div.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', item);
      div.classList.add('dragging');
      playSynthSound('click');
    });

    div.addEventListener('dragend', () => {
      div.classList.remove('dragging');
    });

    sourcesContainer.appendChild(div);
  });

  // Render static targets
  q.pairs.forEach((pair, idx) => {
    const targetBox = document.createElement('div');
    targetBox.className = "matching-dropzone";
    targetBox.innerHTML = `
      <span class="dropzone-label">${pair.match}</span>
      <div class="drop-target-slot" data-match="${pair.match}" data-target-item="${pair.item}">
        <p class="placeholder-drop-text" style="color:var(--text-muted); font-size:0.8rem; margin:0;">Drop match here...</p>
      </div>
    `;

    // Dropzone events
    const slot = targetBox.querySelector('.drop-target-slot');
    
    targetBox.addEventListener('dragover', (e) => {
      e.preventDefault();
      targetBox.style.borderColor = "var(--secondary-color)";
    });

    targetBox.addEventListener('dragleave', () => {
      targetBox.style.borderColor = "var(--glass-border)";
    });

    targetBox.addEventListener('drop', (e) => {
      e.preventDefault();
      targetBox.style.borderColor = "var(--glass-border)";
      const itemVal = e.dataTransfer.getData('text/plain');

      // Append dragged visual element here
      const dragEl = Array.from(sourcesContainer.children).find(el => el.getAttribute('data-value') === itemVal);
      if (dragEl) {
        // Clear children of slot
        slot.innerHTML = "";
        slot.appendChild(dragEl);
        dragEl.draggable = false; // Disable dragging once dropped
        
        activeQuiz.activeMatchedPairs[pair.match] = itemVal;

        // Check if all pairs matched
        if (Object.keys(activeQuiz.activeMatchedPairs).length === q.pairs.length) {
          evaluateMatchingPuzzle(q);
        }
      }
    });

    targetsContainer.appendChild(targetBox);
  });
}

function evaluateMatchingPuzzle(q) {
  clearInterval(activeQuiz.timerInterval);
  let isAllCorrect = true;

  // Validate matches
  const targets = document.querySelectorAll('.matching-dropzone');
  targets.forEach(zone => {
    const slot = zone.querySelector('.drop-target-slot');
    const dragItem = slot.querySelector('.draggable-item');
    const correctVal = slot.getAttribute('data-target-item');
    const actualVal = dragItem ? dragItem.getAttribute('data-value') : "";

    if (actualVal === correctVal) {
      zone.style.borderColor = "var(--success-color)";
      zone.style.background = "rgba(57, 255, 20, 0.05)";
    } else {
      isAllCorrect = false;
      zone.style.borderColor = "var(--error-color)";
      zone.style.background = "rgba(255, 49, 49, 0.05)";
    }
  });

  submitSpecialAnswer(isAllCorrect);
}

// --------------------------------------------------------------------------
// DRAG & DROP PUZZLE: CHRONOLOGICAL ORDERING
// --------------------------------------------------------------------------
function setupOrderingPuzzle(q) {
  const container = document.getElementById('order-items-list');
  container.innerHTML = "";

  // Shuffle initial order
  const items = [...q.items];
  while (JSON.stringify(items) === JSON.stringify(q.correctOrder)) {
    shuffleArray(items);
  }

  items.forEach((item, idx) => {
    const li = document.createElement('li');
    li.className = "order-item";
    li.draggable = true;
    li.innerHTML = `
      <i class="fa-solid fa-bars drag-handle"></i>
      <span>${item}</span>
    `;
    li.setAttribute('data-value', item);

    // Drag events
    li.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', idx);
      li.classList.add('dragging');
      playSynthSound('click');
    });

    li.addEventListener('dragend', () => {
      li.classList.remove('dragging');
    });

    container.appendChild(li);
  });

  // Reordering drops support
  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    const draggingEl = container.querySelector('.dragging');
    const siblings = [...container.querySelectorAll('.order-item:not(.dragging)')];
    
    const nextSibling = siblings.find(sibling => {
      const box = sibling.getBoundingClientRect();
      return e.clientY <= box.top + box.height / 2;
    });

    container.insertBefore(draggingEl, nextSibling);
  });

  container.addEventListener('drop', (e) => {
    e.preventDefault();
    // Insert sorting validation button if not already existing
    let checkBtn = document.getElementById('submit-order-btn');
    if (!checkBtn) {
      checkBtn = document.createElement('button');
      checkBtn.id = "submit-order-btn";
      checkBtn.className = "btn btn-accent btn-glow";
      checkBtn.style.marginTop = "16px";
      checkBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Submit Order';
      checkBtn.onclick = () => evaluateOrderingPuzzle(q);
      container.parentNode.appendChild(checkBtn);
    }
  });
}

function evaluateOrderingPuzzle(q) {
  // Clear evaluation button
  const checkBtn = document.getElementById('submit-order-btn');
  if (checkBtn) checkBtn.remove();

  clearInterval(activeQuiz.timerInterval);

  const container = document.getElementById('order-items-list');
  const items = Array.from(container.querySelectorAll('.order-item'));
  let isAllCorrect = true;

  items.forEach((item, idx) => {
    const val = item.getAttribute('data-value');
    item.draggable = false; // lock
    
    if (val === q.correctOrder[idx]) {
      item.style.borderColor = "var(--success-color)";
      item.style.background = "rgba(57, 255, 20, 0.05)";
    } else {
      isAllCorrect = false;
      item.style.borderColor = "var(--error-color)";
      item.style.background = "rgba(255, 49, 49, 0.05)";
    }
  });

  submitSpecialAnswer(isAllCorrect);
}

// --------------------------------------------------------------------------
// ANSWER VERIFICATION MATRIX & FLOWS
// --------------------------------------------------------------------------
function handleAnswerSubmission(chosenIdx) {
  clearInterval(activeQuiz.timerInterval);
  
  const q = activeQuiz.questions[activeQuiz.currentIndex];
  const isCorrect = (chosenIdx === q.correctIndex);
  
  const secondsSpent = 30 - activeQuiz.secondsLeft;
  
  activeQuiz.answers.push({
    questionId: q.id,
    chosenIndex: chosenIdx,
    correctIndex: q.correctIndex,
    isCorrect: isCorrect,
    timeTaken: secondsSpent
  });

  // Reveal correct/incorrect styling on option buttons
  const buttons = document.querySelectorAll('.option-btn');
  buttons.forEach((btn, idx) => {
    btn.classList.add('locked');
    if (idx === q.correctIndex) {
      btn.classList.add('reveal-correct');
    } else if (idx === chosenIdx) {
      btn.classList.add('reveal-wrong');
    } else {
      btn.classList.add('dimmed');
    }
  });

  // Update explanation block
  const explanationBox = document.getElementById('explanation-box');
  const statusIcon = document.getElementById('explanation-status-icon');
  const statusText = document.getElementById('explanation-status-text');
  const textContent = document.getElementById('explanation-text-content');

  if (isCorrect) {
    activeQuiz.score++;
    activeQuiz.streak++;
    if (activeQuiz.streak > activeQuiz.maxStreak) {
      activeQuiz.maxStreak = activeQuiz.streak;
    }
    
    explanationBox.className = "explanation-box correct-box";
    statusIcon.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    statusText.textContent = "Correct!";
    
    playSynthSound('correct');
    
    // Reward Coins based on streak multipliers
    let coinsEarned = 10;
    if (activeQuiz.streak >= 3) {
      coinsEarned += (activeQuiz.streak * 2);
      showStreakComboBadge();
    }
    state.coins += coinsEarned;
    saveStateToStorage();
  } else {
    // Incorrect answer
    activeQuiz.streak = 0;
    document.getElementById('streak-badge').style.display = "none";
    document.getElementById('streak-combo-panel').style.display = "none";
    
    explanationBox.className = "explanation-box wrong-box";
    statusIcon.innerHTML = '<i class="fa-solid fa-circle-xmark"></i>';
    statusText.textContent = chosenIdx === -1 ? "Out of Time!" : "Incorrect!";
    
    playSynthSound('wrong');
    document.getElementById('question-card').classList.add('shake-animation');

    // Deduct Life
    if (state.livesEnabled) {
      activeQuiz.lives--;
      renderHeartsUI();
      if (activeQuiz.lives <= 0) {
        setTimeout(triggerGameOver, 1200);
        return;
      }
    }
  }

  textContent.textContent = q.explanation || "No additional explanation available.";
  explanationBox.style.display = "block";

  // Enable navigation to next question
  document.getElementById('next-question-btn').disabled = false;
  document.getElementById('hint-btn').disabled = true;
  
  // Refresh Matrix count
  renderMatrixGrid();
}

function submitSpecialAnswer(isCorrect) {
  const q = activeQuiz.questions[activeQuiz.currentIndex];
  const secondsSpent = 30 - activeQuiz.secondsLeft;

  activeQuiz.answers.push({
    questionId: q.id,
    chosenIndex: isCorrect ? 0 : -1,
    correctIndex: 0,
    isCorrect: isCorrect,
    timeTaken: secondsSpent
  });

  const explanationBox = document.getElementById('explanation-box');
  const statusIcon = document.getElementById('explanation-status-icon');
  const statusText = document.getElementById('explanation-status-text');
  const textContent = document.getElementById('explanation-text-content');

  if (isCorrect) {
    activeQuiz.score++;
    activeQuiz.streak++;
    if (activeQuiz.streak > activeQuiz.maxStreak) {
      activeQuiz.maxStreak = activeQuiz.streak;
    }
    explanationBox.className = "explanation-box correct-box";
    statusIcon.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    statusText.textContent = "Puzzle Correct!";
    playSynthSound('correct');
    
    let coinsEarned = 15; // Higher reward for puzzles
    if (activeQuiz.streak >= 3) {
      coinsEarned += (activeQuiz.streak * 2);
      showStreakComboBadge();
    }
    state.coins += coinsEarned;
    saveStateToStorage();
  } else {
    activeQuiz.streak = 0;
    document.getElementById('streak-badge').style.display = "none";
    document.getElementById('streak-combo-panel').style.display = "none";

    explanationBox.className = "explanation-box wrong-box";
    statusIcon.innerHTML = '<i class="fa-solid fa-circle-xmark"></i>';
    statusText.textContent = "Puzzle Failed!";
    playSynthSound('wrong');

    if (state.livesEnabled) {
      activeQuiz.lives--;
      renderHeartsUI();
      if (activeQuiz.lives <= 0) {
        setTimeout(triggerGameOver, 1200);
        return;
      }
    }
  }

  textContent.textContent = q.explanation || "No additional explanation available.";
  explanationBox.style.display = "block";

  document.getElementById('next-question-btn').disabled = false;
  document.getElementById('hint-btn').disabled = true;
  renderMatrixGrid();
}

function showStreakComboBadge() {
  const badge = document.getElementById('streak-badge');
  const txt = document.getElementById('header-streak');
  if (badge && txt) {
    txt.textContent = activeQuiz.streak;
    badge.style.display = "flex";
  }

  const comboPanel = document.getElementById('streak-combo-panel');
  const comboCount = document.getElementById('combo-count');
  if (comboPanel && comboCount) {
    comboCount.textContent = activeQuiz.streak;
    comboPanel.style.display = "block";
  }
}

// Sidebar grid representation of question maps
function renderMatrixGrid() {
  const container = document.getElementById('matrix-grid');
  if (!container) return;
  container.innerHTML = "";

  activeQuiz.questions.forEach((q, idx) => {
    const btn = document.createElement('div');
    btn.className = "matrix-btn";
    btn.textContent = idx + 1;

    // Check status
    if (idx === activeQuiz.currentIndex) {
      btn.classList.add('current');
    }

    const ans = activeQuiz.answers[idx];
    if (ans) {
      if (ans.isCorrect) {
        btn.classList.add('correct');
      } else {
        btn.classList.add('wrong');
      }
    }

    if (activeQuiz.bookmarkedQuestions.includes(q.id)) {
      btn.classList.add('bookmarked');
    }

    container.appendChild(btn);
  });
}

function loadNextQuestion() {
  activeQuiz.currentIndex++;
  if (activeQuiz.currentIndex < activeQuiz.questions.length) {
    renderActiveQuestion();
  } else {
    // Finished Quiz
    triggerQuizFinished();
  }
}

// ==========================================================================
// 7. HINT SYSTEMS, BOOKMARKS & PAUSING OVERLAYS
// ==========================================================================

function executeHint() {
  if (state.coins < 20) {
    alert("Not enough coins! Hints cost 20 🪙.");
    return;
  }

  const q = activeQuiz.questions[activeQuiz.currentIndex];
  if (q.type === 'matching' || q.type === 'ordering') {
    // Drag Match hints: reveal explanation clue
    alert(`💡 Hint: ${q.hint}`);
    return;
  }

  // standard choice 50/50 hint: hide two incorrect options
  const buttons = document.querySelectorAll('.option-btn');
  let hiddenCount = 0;
  const incorrectIndices = [];

  q.options.forEach((opt, idx) => {
    if (idx !== q.correctIndex) {
      incorrectIndices.push(idx);
    }
  });

  // Shuffle incorrect options and choose two to hide
  shuffleArray(incorrectIndices);
  const toHide = incorrectIndices.slice(0, 2);

  buttons.forEach((btn, idx) => {
    if (toHide.includes(idx)) {
      btn.style.opacity = "0.1";
      btn.style.pointerEvents = "none";
    }
  });

  state.coins -= 20;
  activeQuiz.hintsUsed++;
  saveStateToStorage();
  playSynthSound('click');
  document.getElementById('hint-btn').disabled = true;
}

function toggleBookmark() {
  const q = activeQuiz.questions[activeQuiz.currentIndex];
  if (!q) return;

  const idx = activeQuiz.bookmarkedQuestions.indexOf(q.id);
  if (idx > -1) {
    activeQuiz.bookmarkedQuestions.splice(idx, 1);
  } else {
    activeQuiz.bookmarkedQuestions.push(q.id);
  }
  
  updateBookmarkButtonUI(q.id);
  renderMatrixGrid();
  playSynthSound('click');
}

function togglePauseQuiz() {
  activeQuiz.isPaused = !activeQuiz.isPaused;
  const modal = document.getElementById('quiz-pause-modal');
  if (activeQuiz.isPaused) {
    modal.classList.add('active');
  } else {
    modal.classList.remove('active');
    // Restart timer tick if active
    if (state.timerEnabled) {
      // Just keep running
    }
  }
  playSynthSound('click');
}

function triggerGameOver() {
  if (activeQuiz.timerInterval) clearInterval(activeQuiz.timerInterval);
  document.getElementById('quiz-gameover-modal').classList.add('active');
  playSynthSound('wrong');
}

// ==========================================================================
// 8. CELEBRATIONS & SCORES DISPLAY
// ==========================================================================

function triggerQuizFinished() {
  if (activeQuiz.timerInterval) clearInterval(activeQuiz.timerInterval);
  navigateToScreen('screen-result');

  // Confetti triggering based on accuracy
  const totalCount = activeQuiz.questions.length;
  const accuracy = Math.round((activeQuiz.score / totalCount) * 100);
  
  playSynthSound('complete');

  if (accuracy >= 80) {
    // Trigger canvas confetti
    try {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.warn("Canvas Confetti CDN not loaded yet.");
    }
  }

  // Adjust score display
  document.getElementById('result-category').textContent = activeQuiz.isDailyChallenge ? "Mixed Daily" : quizQuestions[activeQuiz.categoryKey].name;
  document.getElementById('result-diff').textContent = activeQuiz.difficulty;
  document.getElementById('result-score-ratio').textContent = `${activeQuiz.score} / ${totalCount}`;
  document.getElementById('result-score-percent').textContent = `${accuracy}% Accuracy`;

  // Calculate stats
  let totalSecSpent = 0;
  activeQuiz.answers.forEach(a => totalSecSpent += a.timeTaken);
  const min = Math.floor(totalSecSpent / 60);
  const sec = totalSecSpent % 60;
  const timeStr = sec < 10 ? `${min}:0${sec}` : `${min}:${sec}`;
  document.getElementById('result-time-taken').textContent = timeStr;

  document.getElementById('result-max-streak').textContent = activeQuiz.maxStreak;
  document.getElementById('result-lives-left').textContent = state.livesEnabled ? `${activeQuiz.lives} / 3` : "N/A";

  // Coins Earned display
  let coinsReward = activeQuiz.score * 5; // standard base reward
  if (activeQuiz.isDailyChallenge && accuracy >= 70) {
    coinsReward += 100; // daily challenge payout
    state.dailyLastPlayed = new Date().toDateString();
  }
  document.getElementById('result-coins-earned').textContent = `+${coinsReward}`;
  state.coins += coinsReward;

  // Grade review
  let emoji = "🎉";
  let title = "Congratulations!";
  if (accuracy === 100) {
    emoji = "🏆";
    title = "Perfect Score!";
  } else if (accuracy >= 80) {
    emoji = "⭐";
    title = "Excellent Job!";
  } else if (accuracy >= 50) {
    emoji = "👍";
    title = "Well Done!";
  } else {
    emoji = "📚";
    title = "Keep Practicing!";
  }
  document.getElementById('result-emoji').textContent = emoji;
  document.getElementById('result-title').textContent = title;

  // Check achievements & badges unlocked
  const newlyUnlockedBadges = checkBadgesUnlockConditions(accuracy, totalSecSpent);
  renderUnlockedBadgesResultPanel(newlyUnlockedBadges);

  // Push to local storage database logs
  const points = (activeQuiz.score * 100) + (activeQuiz.maxStreak * 20) + (state.livesEnabled ? activeQuiz.lives * 50 : 0);
  
  const historyRecord = {
    date: new Date().toLocaleString(),
    category: activeQuiz.isDailyChallenge ? "Mixed Daily" : quizQuestions[activeQuiz.categoryKey].name,
    difficulty: activeQuiz.difficulty,
    score: `${activeQuiz.score}/${totalCount}`,
    accuracy: accuracy,
    maxStreak: activeQuiz.maxStreak,
    timeSpent: timeStr,
    secondsSpent: totalSecSpent,
    points: points,
    id: 'req_' + Date.now()
  };

  state.history.push(historyRecord);

  // If time attacks enabled, add to global leaderboards
  if (state.timerEnabled) {
    const leadRecord = {
      username: state.username,
      category: historyRecord.category,
      score: historyRecord.score,
      accuracy: accuracy,
      time: timeStr,
      date: new Date().toISOString().split('T')[0],
      points: points
    };
    state.leaderboard.push(leadRecord);
    // Sort leaderboard desc
    state.leaderboard.sort((a, b) => b.points - a.points);
  }

  saveStateToStorage();
}

function checkBadgesUnlockConditions(accuracy, totalSecSpent) {
  const newlyUnlocked = [];
  const avgSec = totalSecSpent / activeQuiz.questions.length;

  if (accuracy === 100 && !state.badges.includes("perfect_score")) {
    state.badges.push("perfect_score");
    newlyUnlocked.push("perfect_score");
  }

  if (avgSec < 6 && !state.badges.includes("speed_genius")) {
    state.badges.push("speed_genius");
    newlyUnlocked.push("speed_genius");
  }

  if (activeQuiz.maxStreak >= 5 && !state.badges.includes("streak_master")) {
    state.badges.push("streak_master");
    newlyUnlocked.push("streak_master");
  }

  if (state.history.length >= 9 && !state.badges.includes("quiz_master")) {
    state.badges.push("quiz_master");
    newlyUnlocked.push("quiz_master");
  }

  if (state.coins >= 300 && !state.badges.includes("coin_hoarder")) {
    state.badges.push("coin_hoarder");
    newlyUnlocked.push("coin_hoarder");
  }

  if (activeQuiz.difficulty === "hard" && activeQuiz.lives === 3 && state.livesEnabled && !state.badges.includes("hardcore")) {
    state.badges.push("hardcore");
    newlyUnlocked.push("hardcore");
  }

  return newlyUnlocked;
}

function renderUnlockedBadgesResultPanel(newlyUnlocked) {
  const container = document.getElementById('unlocked-badges-container');
  const row = document.getElementById('result-badges-row');
  if (!container || !row) return;

  if (newlyUnlocked.length === 0) {
    container.style.display = "none";
    return;
  }

  container.style.display = "block";
  row.innerHTML = "";

  newlyUnlocked.forEach(badgeId => {
    const badge = BADGES.find(b => b.id === badgeId);
    if (badge) {
      const chip = document.createElement('span');
      chip.className = "badge-chip";
      chip.innerHTML = `<i class="fa-solid ${badge.icon}"></i> ${badge.name}`;
      row.appendChild(chip);
    }
  });
}

// ==========================================================================
// 9. DETAILED ANSWERS REVIEW SCREEN
// ==========================================================================

function renderDetailedReviewList() {
  const container = document.getElementById('review-questions-list');
  if (!container) return;
  container.innerHTML = "";

  activeQuiz.questions.forEach((q, idx) => {
    const ans = activeQuiz.answers[idx];
    const card = document.createElement('div');
    
    const isCorrect = ans ? ans.isCorrect : false;
    card.className = `review-card glass-card ${isCorrect ? 'correct-card' : 'wrong-card'}`;

    let answersListMarkup = "";
    if (q.options) {
      // Multiple Choice options rendering
      answersListMarkup = `<div class="review-options-summary">`;
      q.options.forEach((opt, oIdx) => {
        let optionClass = "";
        let checkIcon = "";
        
        if (oIdx === q.correctIndex) {
          optionClass = "correct";
          checkIcon = `<i class="fa-solid fa-check-circle"></i>`;
        } else if (ans && oIdx === ans.chosenIndex) {
          optionClass = "incorrect-chosen";
          checkIcon = `<i class="fa-solid fa-times-circle"></i>`;
        }
        
        answersListMarkup += `
          <div class="review-option-item ${optionClass}">
            <span>${String.fromCharCode(65 + oIdx)}. ${opt}</span>
            <span>${checkIcon}</span>
          </div>
        `;
      });
      answersListMarkup += `</div>`;
    } else if (q.type === 'matching') {
      // Matching
      answersListMarkup = `<div class="review-options-summary">`;
      q.pairs.forEach(pair => {
        answersListMarkup += `
          <div class="review-option-item correct">
            <span>${pair.item} ➔ ${pair.match}</span>
            <span><i class="fa-solid fa-check-circle"></i></span>
          </div>
        `;
      });
      answersListMarkup += `</div>`;
    } else if (q.type === 'ordering') {
      // Ordering
      answersListMarkup = `<div class="review-options-summary">`;
      q.correctOrder.forEach((item, oIdx) => {
        answersListMarkup += `
          <div class="review-option-item correct">
            <span>Rank ${oIdx + 1}: ${item}</span>
            <span><i class="fa-solid fa-check-circle"></i></span>
          </div>
        `;
      });
      answersListMarkup += `</div>`;
    }

    card.innerHTML = `
      <div class="review-header-row">
        <span class="review-status-pill">${isCorrect ? 'Correct' : (ans && ans.chosenIndex === -1 ? 'Timeout' : 'Incorrect')}</span>
        <span style="font-size:0.8rem; color:var(--text-muted);">Question ${idx + 1}</span>
      </div>
      <h4 class="review-question-text">${q.question}</h4>
      ${answersListMarkup}
      <div class="review-explanation">
        <strong>Explanation:</strong> ${q.explanation || "No additional text details provided."}
      </div>
    `;

    container.appendChild(card);
  });

  navigateToScreen('screen-review');
}

// ==========================================================================
// 10. LEADERBOARDS & SCORES HISTORY LOGS
// ==========================================================================

function renderLeaderboardList(categoryFilter = "all") {
  const tbody = document.getElementById('leaderboard-rows');
  if (!tbody) return;
  tbody.innerHTML = "";

  let rankIdx = 1;
  state.leaderboard.forEach(row => {
    // Category matches logic
    const catSimple = row.category.toLowerCase().replace(/[^a-z]/g, "");
    const filterSimple = categoryFilter.toLowerCase();
    
    if (categoryFilter !== "all" && !catSimple.includes(filterSimple)) {
      return;
    }

    const tr = document.createElement('tr');
    
    let rankBadgeClass = "rank-other";
    if (rankIdx === 1) rankBadgeClass = "rank-1";
    else if (rankIdx === 2) rankBadgeClass = "rank-2";
    else if (rankIdx === 3) rankBadgeClass = "rank-3";

    tr.innerHTML = `
      <td><span class="rank-badge-table ${rankBadgeClass}">${rankIdx}</span></td>
      <td><strong>${row.username}</strong> ${row.username === state.username ? '<span class="badge badge-category" style="font-size:0.6rem; padding:2px 6px;">You</span>' : ''}</td>
      <td>${row.category}</td>
      <td>${row.score}</td>
      <td>${row.accuracy}%</td>
      <td>${row.time}</td>
      <td>${row.date}</td>
    `;

    tbody.appendChild(tr);
    rankIdx++;
  });

  // Render personal rank status
  const userRankIndex = state.leaderboard.findIndex(r => r.username === state.username);
  const userRankVal = document.getElementById('user-rank-val');
  if (userRankVal) {
    userRankVal.textContent = userRankIndex > -1 ? `#${userRankIndex + 1}` : "#--";
  }

  // XP estimation (sum points)
  let totalXP = 0;
  state.leaderboard.forEach(r => {
    if (r.username === state.username) totalXP += r.points;
  });
  const xpVal = document.getElementById('rank-points-val');
  if (xpVal) xpVal.textContent = `${totalXP} XP`;
  
  const coinsVal = document.getElementById('rank-coins-val');
  if (coinsVal) coinsVal.textContent = `${state.coins} 🪙`;
}

function renderQuizHistoryList() {
  const tbody = document.getElementById('history-rows');
  const empty = document.getElementById('history-empty-state');
  if (!tbody || !empty) return;

  tbody.innerHTML = "";

  if (state.history.length === 0) {
    tbody.parentNode.parentNode.style.display = "none";
    empty.style.display = "flex";
    return;
  }

  tbody.parentNode.parentNode.style.display = "block";
  empty.style.display = "none";

  // Display newest first
  const reversed = [...state.history].reverse();
  reversed.forEach(row => {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td>${row.date}</td>
      <td><strong>${row.category}</strong></td>
      <td>${row.difficulty}</td>
      <td>${row.score}</td>
      <td>${row.accuracy}%</td>
      <td>🔥 ${row.maxStreak}</td>
      <td>${row.timeSpent}</td>
      <td>
        <button class="btn btn-outline" style="padding:6px 12px; font-size:0.75rem;" data-cert-id="${row.id}">
          <i class="fa-solid fa-award"></i> Claim Certificate
        </button>
      </td>
      <td>
        <button class="btn btn-danger" style="padding:6px 12px; font-size:0.75rem;" data-delete-id="${row.id}">
          <i class="fa-solid fa-trash"></i>
        </button>
      </td>
    `;

    // Hook claim cert button
    tr.querySelector('[data-cert-id]').onclick = () => {
      openCertificateDesk(row);
    };

    // Hook delete record button
    tr.querySelector('[data-delete-id]').onclick = () => {
      if (confirm("Delete this quiz attempt from your history log?")) {
        state.history = state.history.filter(h => h.id !== row.id);
        saveStateToStorage();
        renderQuizHistoryList();
      }
    };

    tbody.appendChild(tr);
  });
}

// ==========================================================================
// 11. USER PERFORMANCE ANALYTICS CHARTS (CHART.JS)
// ==========================================================================

let categoryChartInstance = null;
let historyChartInstance = null;

function renderDashboardCharts() {
  const catCanvas = document.getElementById('categoryChart');
  const histCanvas = document.getElementById('historyChart');
  if (!catCanvas || !histCanvas) return;

  // Calculate statistics
  document.getElementById('dash-quizzes-taken').textContent = state.history.length;
  
  let maxAcc = 0;
  let sumAcc = 0;
  state.history.forEach(h => {
    if (h.accuracy > maxAcc) maxAcc = h.accuracy;
    sumAcc += h.accuracy;
  });

  const avgAcc = state.history.length > 0 ? Math.round(sumAcc / state.history.length) : 0;
  document.getElementById('dash-highest-accuracy').textContent = `${maxAcc}%`;
  document.getElementById('dash-avg-accuracy').textContent = `${avgAcc}%`;
  document.getElementById('dash-badges-unlocked').textContent = state.badges.length;

  // Destructure database calculations for charts
  const categoryAccMap = {};
  const categoryCountMap = {};

  state.history.forEach(h => {
    if (!categoryAccMap[h.category]) {
      categoryAccMap[h.category] = 0;
      categoryCountMap[h.category] = 0;
    }
    categoryAccMap[h.category] += h.accuracy;
    categoryCountMap[h.category]++;
  });

  const chartCategories = Object.keys(quizQuestions).map(key => quizQuestions[key].name);
  const chartAccValues = chartCategories.map(name => {
    const count = categoryCountMap[name] || 0;
    return count > 0 ? Math.round(categoryAccMap[name] / count) : 0;
  });

  // Setup Theme color schemes dynamically based on current styles
  const styles = getComputedStyle(document.documentElement);
  const primaryColor = styles.getPropertyValue('--primary-color').trim() || '#ff007f';
  const secondaryColor = styles.getPropertyValue('--secondary-color').trim() || '#00f2fe';

  // Destroy previous instances to avoid rendering overlays
  if (categoryChartInstance) categoryChartInstance.destroy();
  if (historyChartInstance) historyChartInstance.destroy();

  // Radar/Bar category chart
  categoryChartInstance = new Chart(catCanvas, {
    type: 'bar',
    data: {
      labels: chartCategories,
      datasets: [{
        label: 'Average Accuracy %',
        data: chartAccValues,
        backgroundColor: primaryColor + 'cc',
        borderColor: primaryColor,
        borderWidth: 1,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, max: 100, ticks: { color: styles.getPropertyValue('--text-secondary') } },
        x: { ticks: { color: styles.getPropertyValue('--text-secondary') } }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });

  // Recent Quizzes Line chart
  const recentHistory = state.history.slice(-7);
  const historyLabels = recentHistory.map((h, i) => `Quiz ${i+1}`);
  const historyValues = recentHistory.map(h => h.accuracy);

  historyChartInstance = new Chart(histCanvas, {
    type: 'line',
    data: {
      labels: historyLabels.length > 0 ? historyLabels : ["None"],
      datasets: [{
        label: 'Accuracy %',
        data: historyValues.length > 0 ? historyValues : [0],
        fill: true,
        backgroundColor: secondaryColor + '22',
        borderColor: secondaryColor,
        borderWidth: 2,
        tension: 0.3,
        pointBackgroundColor: primaryColor,
        pointBorderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, max: 100, ticks: { color: styles.getPropertyValue('--text-secondary') } },
        x: { ticks: { color: styles.getPropertyValue('--text-secondary') } }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });
}

function renderAchievementsShowcase() {
  const container = document.getElementById('badges-showcase-grid');
  if (!container) return;
  container.innerHTML = "";

  BADGES.forEach(badge => {
    const isUnlocked = state.badges.includes(badge.id);
    const card = document.createElement('div');
    card.className = `showcase-badge-card ${isUnlocked ? 'unlocked' : 'locked'}`;

    card.innerHTML = `
      <div class="showcase-badge-icon">
        <i class="fa-solid ${badge.icon}"></i>
      </div>
      <h5>${badge.name}</h5>
      <p>${badge.desc}</p>
    `;
    container.appendChild(card);
  });
}

// ==========================================================================
// 12. CANVAS CERTIFICATE DESK GENERATOR
// ==========================================================================

let activeCertData = null;

function openCertificateDesk(historyItem) {
  activeCertData = historyItem;
  navigateToScreen('screen-certificate');

  document.getElementById('cert-meta-topic').textContent = historyItem.category;
  document.getElementById('cert-meta-diff').textContent = historyItem.difficulty;
  document.getElementById('cert-meta-score').textContent = `${historyItem.accuracy}% (${historyItem.score})`;
  document.getElementById('cert-meta-date').textContent = historyItem.date.split(',')[0];

  drawCertificate();
}

function drawCertificate() {
  const canvas = document.getElementById('certificateCanvas');
  if (!canvas || !activeCertData) return;
  const ctx = canvas.getContext('2d');

  const nameVal = document.getElementById('certificate-name-input').value || "Quiz Champion";

  // Standard sizes: 800 x 600
  ctx.clearRect(0, 0, 800, 600);

  // Background Gradient
  const bgGrad = ctx.createRadialGradient(400, 300, 10, 400, 300, 500);
  bgGrad.addColorStop(0, '#1a1829');
  bgGrad.addColorStop(1, '#0c0b12');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 800, 600);

  // Double Border Details
  ctx.lineWidth = 15;
  const borderGrad = ctx.createLinearGradient(0, 0, 800, 600);
  borderGrad.addColorStop(0, '#ff007f');
  borderGrad.addColorStop(0.5, '#00f2fe');
  borderGrad.addColorStop(1, '#ffd700');
  ctx.strokeStyle = borderGrad;
  ctx.strokeRect(15, 15, 770, 570);

  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.strokeRect(35, 35, 730, 530);

  // Inner corner brackets
  ctx.strokeStyle = '#00f2fe';
  ctx.lineWidth = 3;
  // Top-Left corner
  ctx.beginPath();
  ctx.moveTo(50, 80); ctx.lineTo(50, 50); ctx.lineTo(80, 50);
  ctx.stroke();
  // Top-Right corner
  ctx.beginPath();
  ctx.moveTo(750, 80); ctx.lineTo(750, 50); ctx.lineTo(720, 50);
  ctx.stroke();
  // Bottom-Left corner
  ctx.beginPath();
  ctx.moveTo(50, 520); ctx.lineTo(50, 550); ctx.lineTo(80, 550);
  ctx.stroke();
  // Bottom-Right corner
  ctx.beginPath();
  ctx.moveTo(750, 520); ctx.lineTo(750, 550); ctx.lineTo(720, 550);
  ctx.stroke();

  // Content typography
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Sub-header
  ctx.fillStyle = '#ff007f';
  ctx.font = 'bold 16px "Outfit"';
  ctx.fillText('MINDPULSE QUIZ ACADEMY', 400, 100);

  // Main Header
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px "Outfit"';
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', 400, 150);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.font = '16px "Outfit"';
  ctx.fillText('This is proudly presented to', 400, 210);

  // Recipient Name
  ctx.fillStyle = '#00f2fe';
  ctx.font = 'bold 42px "Outfit"';
  ctx.fillText(nameVal, 400, 265);

  // Divider lines
  ctx.strokeStyle = 'rgba(0, 242, 254, 0.3)';
  ctx.beginPath();
  ctx.moveTo(250, 300);
  ctx.lineTo(550, 300);
  ctx.stroke();

  // Description
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.font = '17px "Outfit"';
  const scoreMsg = `for demonstrating outstanding proficiency in the "${activeCertData.category}" Quiz.`;
  ctx.fillText(scoreMsg, 400, 335);

  const statsMsg = `Difficulty: ${activeCertData.difficulty.toUpperCase()}  |  Accuracy: ${activeCertData.accuracy}%  |  Score: ${activeCertData.score}`;
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 15px "Outfit"';
  ctx.fillText(statsMsg, 400, 370);

  // Digital Badge Graphic
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.beginPath();
  ctx.arc(400, 470, 45, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(400, 470, 40, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 12px "Outfit"';
  ctx.fillText('VERIFIED', 400, 462);
  ctx.fillText('EXCELLENCE', 400, 478);

  // Date Signature columns
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.font = '14px "Outfit"';
  ctx.fillText(`Date: ${activeCertData.date.split(',')[0]}`, 100, 490);
  ctx.beginPath();
  ctx.moveTo(100, 480); ctx.lineTo(220, 480);
  ctx.stroke();

  ctx.textAlign = 'right';
  ctx.fillText('Authorized Signature', 700, 490);
  ctx.font = 'italic 18px "Outfit"';
  ctx.fillStyle = '#ff007f';
  ctx.fillText('MindPulse CEO', 700, 460);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.beginPath();
  ctx.moveTo(580, 480); ctx.lineTo(700, 480);
  ctx.stroke();
}

function downloadCertificateAsImage() {
  const canvas = document.getElementById('certificateCanvas');
  if (!canvas) return;
  
  const link = document.createElement('a');
  link.download = `Certificate_${state.username || 'Champion'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  playSynthSound('click');
}

function printCertificateAsPDF() {
  // Uses canvas to print nicely via temporary document print popup
  const canvas = document.getElementById('certificateCanvas');
  if (!canvas) return;

  const dataUrl = canvas.toDataURL('image/png');
  const win = window.open('', '_blank');
  win.document.write(`
    <html>
      <head>
        <title>Print Certificate</title>
        <style>
          body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #000; }
          img { max-width: 100%; height: auto; box-shadow: 0 0 20px rgba(0,0,0,0.5); }
          @media print {
            body { background: #fff; }
            img { max-width: 100%; height: auto; }
          }
        </style>
      </head>
      <body onload="window.print();window.close();">
        <img src="${dataUrl}" />
      </body>
    </html>
  `);
  win.document.close();
  playSynthSound('click');
}

// ==========================================================================
// 13. SETTINGS CONTROLS & THEME SHOP
// ==========================================================================

function populateSettingsView() {
  // Set profile form input
  document.getElementById('settings-username-input').value = state.username;
  
  // Set checkboxes
  document.getElementById('settings-sound-toggle').checked = state.soundEnabled;
  document.getElementById('settings-timer-toggle').checked = state.timerEnabled;
  document.getElementById('settings-lives-toggle').checked = state.livesEnabled;

  // Build Theme selection grids (unlockable themes)
  const container = document.getElementById('theme-selector-grid');
  if (!container) return;
  container.innerHTML = "";

  THEMES.forEach(theme => {
    const isUnlocked = state.unlockedThemes.includes(theme.id);
    const isActive = (state.currentTheme === theme.id);
    
    const btn = document.createElement('button');
    btn.className = `theme-selector-btn ${isActive ? 'active' : ''} ${!isUnlocked ? 'locked-theme' : ''}`;
    btn.setAttribute('data-theme', theme.id);

    btn.innerHTML = `
      <div style="font-weight: 700;">${theme.name}</div>
      <div style="font-size:0.75rem; color:var(--text-secondary);">${theme.desc}</div>
      <div class="theme-color-preview">
        <span class="theme-dot" style="background-color: ${theme.colors[0]};"></span>
        <span class="theme-dot" style="background-color: ${theme.colors[1]};"></span>
      </div>
    `;

    btn.addEventListener('click', () => {
      if (!isUnlocked) {
        // Unlock with coins
        if (state.coins >= theme.cost) {
          if (confirm(`Unlock the ${theme.name} theme for ${theme.cost} coins?`)) {
            state.coins -= theme.cost;
            state.unlockedThemes.push(theme.id);
            saveStateToStorage();
            populateSettingsView();
            applyTheme(theme.id);
            playSynthSound('complete');
          }
        } else {
          alert(`Not enough coins! You need ${theme.cost} coins to unlock this theme.`);
        }
      } else {
        // Apply theme
        applyTheme(theme.id);
        saveStateToStorage();
      }
    });

    container.appendChild(btn);
  });
}

function updateHeaderStats() {
  // Update Coin values
  document.getElementById('header-coins').textContent = state.coins;
  
  // Update Sidebar values
  document.getElementById('sidebar-username').textContent = state.username;

  // Compute Experience levels
  let totalXP = 0;
  state.history.forEach(h => totalXP += h.points);
  
  let lvl = "Novice";
  if (totalXP >= 5000) lvl = "Omniscient";
  else if (totalXP >= 2500) lvl = "Sage";
  else if (totalXP >= 1200) lvl = "Scholar";
  else if (totalXP >= 500) lvl = "Apprentice";

  const numLvl = Math.floor(totalXP / 600) + 1;
  document.getElementById('sidebar-level').textContent = `Level ${numLvl} ${lvl}`;
}

// Reset profiles completely
function resetAllAppData() {
  if (confirm("🚨 WARNING: This will permanently delete your profiles, achievements, coins, and history logs. Proceed?")) {
    localStorage.removeItem('mindpulse_gamestate');
    state = { ...DEFAULT_STATE };
    saveStateToStorage();
    applyTheme('cyberpunk');
    navigateToScreen('screen-home');
    alert("Application data successfully reset.");
  }
}

// ==========================================================================
// 14. EVENT HANDLERS & INITIALIZATION
// ==========================================================================

function initApp() {
  // Load local state
  loadStateFromStorage();
  updateHeaderStats();
  populateCategoryGrid();
  checkDailyChallengeWidget();

  // Navigation Links listeners
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      const screenId = link.getAttribute('data-screen');
      navigateToScreen(screenId);
    });
  });

  // Mobile Hamburger Toggle
  document.getElementById('mobile-menu-toggle').addEventListener('click', () => {
    const sidebar = document.getElementById('app-sidebar');
    sidebar.classList.toggle('drawer-open');
    playSynthSound('click');
  });

  // Click logo directs back home
  document.getElementById('logo-home-btn').addEventListener('click', () => {
    navigateToScreen('screen-home');
  });

  // Main banner Quick-starts
  document.getElementById('hero-quickstart-btn').addEventListener('click', () => {
    // Choose random category and start easy
    const keys = Object.keys(quizQuestions);
    const randCat = keys[Math.floor(Math.random() * keys.length)];
    startQuizSession(randCat, "easy");
  });

  // Main banner Daily Challenge Button
  document.getElementById('hero-challenge-btn').addEventListener('click', () => {
    startQuizSession("mixed", "medium", true);
  });
  
  document.getElementById('start-daily-btn').addEventListener('click', () => {
    startQuizSession("mixed", "medium", true);
  });

  // Quick light/dark switch
  document.getElementById('theme-quick-toggle').addEventListener('click', () => {
    const nextTheme = (state.currentTheme === 'light') ? 'cyberpunk' : 'light';
    applyTheme(nextTheme);
    saveStateToStorage();
    playSynthSound('click');
  });

  // Active quiz action buttons listeners
  document.getElementById('next-question-btn').addEventListener('click', () => {
    loadNextQuestion();
    playSynthSound('click');
  });

  document.getElementById('hint-btn').addEventListener('click', () => {
    executeHint();
  });

  document.getElementById('quiz-bookmark-btn').addEventListener('click', () => {
    toggleBookmark();
  });

  document.getElementById('quiz-pause-btn').addEventListener('click', () => {
    togglePauseQuiz();
  });

  document.getElementById('quiz-volume-btn').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    const volIcon = document.getElementById('quiz-volume-btn').querySelector('i');
    if (state.soundEnabled) {
      volIcon.className = "fa-solid fa-volume-high";
    } else {
      volIcon.className = "fa-solid fa-volume-xmark";
    }
    saveStateToStorage();
    playSynthSound('click');
  });

  // Modal actions
  document.getElementById('pause-resume-btn').addEventListener('click', () => {
    togglePauseQuiz();
  });

  document.getElementById('pause-exit-btn').addEventListener('click', () => {
    document.getElementById('quiz-pause-modal').classList.remove('active');
    navigateToScreen('screen-home');
  });

  document.getElementById('gameover-restart-btn').addEventListener('click', () => {
    document.getElementById('quiz-gameover-modal').classList.remove('active');
    startQuizSession(activeQuiz.categoryKey, activeQuiz.difficulty, activeQuiz.isDailyChallenge);
  });

  document.getElementById('gameover-exit-btn').addEventListener('click', () => {
    document.getElementById('quiz-gameover-modal').classList.remove('active');
    navigateToScreen('screen-home');
  });

  // Quiz Results Actions listeners
  document.getElementById('result-restart-btn').addEventListener('click', () => {
    startQuizSession(activeQuiz.categoryKey, activeQuiz.difficulty, activeQuiz.isDailyChallenge);
  });

  document.getElementById('result-review-btn').addEventListener('click', () => {
    renderDetailedReviewList();
  });

  document.getElementById('result-certificate-btn').addEventListener('click', () => {
    const newestRecord = state.history[state.history.length - 1];
    if (newestRecord) openCertificateDesk(newestRecord);
  });

  document.getElementById('result-share-btn').addEventListener('click', () => {
    const textStr = `I scored ${activeQuiz.score}/${activeQuiz.questions.length} on the MindPulse ${activeQuiz.categoryKey} Quiz! Challenge yourself at MindPulse!`;
    const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(textStr)}`;
    window.open(shareUrl, '_blank');
  });

  // Review answers buttons back to result
  document.getElementById('review-close-btn').addEventListener('click', () => {
    navigateToScreen('screen-result');
  });

  // Leaderboard filters
  document.querySelectorAll('.lead-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      document.querySelectorAll('.lead-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderLeaderboardList(tab.getAttribute('data-filter'));
    });
  });

  // Clear History
  document.getElementById('clear-history-btn').addEventListener('click', () => {
    if (confirm("Are you sure you want to clear your local quiz log?")) {
      state.history = [];
      saveStateToStorage();
      renderQuizHistoryList();
    }
  });

  document.getElementById('history-start-now-btn').addEventListener('click', () => {
    navigateToScreen('screen-home');
  });

  // Save profiles edits
  document.getElementById('profile-settings-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inputVal = document.getElementById('settings-username-input').value.trim();
    if (inputVal) {
      state.username = inputVal;
      saveStateToStorage();
      alert("Username saved successfully!");
    }
  });

  // Settings switches
  document.getElementById('settings-sound-toggle').addEventListener('change', (e) => {
    state.soundEnabled = e.target.checked;
    saveStateToStorage();
  });

  document.getElementById('settings-timer-toggle').addEventListener('change', (e) => {
    state.timerEnabled = e.target.checked;
    saveStateToStorage();
  });

  document.getElementById('settings-lives-toggle').addEventListener('change', (e) => {
    state.livesEnabled = e.target.checked;
    saveStateToStorage();
  });

  document.getElementById('reset-game-data-btn').addEventListener('click', () => {
    resetAllAppData();
  });

  // Certificate desk modifiers
  document.getElementById('certificate-name-input').addEventListener('input', () => {
    drawCertificate();
  });

  document.getElementById('download-cert-img-btn').addEventListener('click', () => {
    downloadCertificateAsImage();
  });

  document.getElementById('download-cert-pdf-btn').addEventListener('click', () => {
    printCertificateAsPDF();
  });

  document.getElementById('cert-back-btn').addEventListener('click', () => {
    navigateToScreen('screen-result');
  });

  document.getElementById('dashboard-refresh-btn').addEventListener('click', () => {
    renderDashboardCharts();
  });

  // Monitor online status
  window.addEventListener('online', () => toggleOnlineStatusIndicator(true));
  window.addEventListener('offline', () => toggleOnlineStatusIndicator(false));
  toggleOnlineStatusIndicator(navigator.onLine);
}

function toggleOnlineStatusIndicator(isOnline) {
  const indicator = document.getElementById('offline-indicator');
  if (!indicator) return;

  if (isOnline) {
    indicator.className = "offline-indicator";
    indicator.querySelector('span').textContent = "Online";
    indicator.querySelector('i').className = "fa-solid fa-wifi";
  } else {
    indicator.className = "offline-indicator offline";
    indicator.querySelector('span').textContent = "Offline Mode";
    indicator.querySelector('i').className = "fa-solid fa-ban";
  }
}

// Window load trigger setup
window.addEventListener('DOMContentLoaded', initApp);
window.addEventListener('click', () => {
  // Warmup AudioContext on first body click due to browser restrictions
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
});

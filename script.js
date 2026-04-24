// =============================================
//   STONE PAPER SCISSORS — ARENA
//   Professional JavaScript Logic
// =============================================

const EMOJIS = { stone: '✊', paper: '🖐️', scissors: '✌️' };
const RULES = {
  stone:    { beats: 'scissors', msg: 'Stone crushes Scissors' },
  paper:    { beats: 'stone',    msg: 'Paper covers Stone' },
  scissors: { beats: 'paper',    msg: 'Scissors cuts Paper' }
};
const COLORS = ['#f5c842','#ff6b6b','#6bffb8','#4d9fff','#ff9900','#c77dff'];

const DIFFICULTY = {
  0: { name: 'Easy',   label: '🟢 Easy',   cls: 'easy',   cheatChance: 0,    icon: '😴' },
  1: { name: 'Medium', label: '🟡 Medium', cls: 'medium', cheatChance: 0.45, icon: '🤔' },
  2: { name: 'Hard',   label: '🔴 Hard',   cls: 'hard',   cheatChance: 0.80, icon: '😈' },
};

let state = {
  score1: 0,
  score2: 0,
  round: 1,
  bestOf: 3,
  winsNeeded: 2,
  history: [],
  locked: false,
  difficulty: 0,
  lastPlayerChoice: null,
};

// ── Init ──────────────────────────────────────
window.onload = () => {
  createParticles();
  updateUI();
  setDifficulty(0);
};

// ── Particles ─────────────────────────────────
function createParticles() {
  const container = document.getElementById('particles');
  const count = 30;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 8 + 3;
    const colorIndex = Math.floor(Math.random() * COLORS.length);
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      background: ${COLORS[colorIndex]};
      animation-duration: ${Math.random() * 12 + 8}s;
      animation-delay: ${Math.random() * 10}s;
    `;
    container.appendChild(p);
  }
}

// ── Select Rounds ─────────────────────────────
function selectRounds(n, btn) {
  document.querySelectorAll('.round-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.bestOf = n;
  state.winsNeeded = Math.ceil(n / 2);
  document.getElementById('bestOf').textContent = n;
  newGame();
}

// ── Main Play Function ────────────────────────
function play(playerChoice) {
  if (state.locked) return;
  state.locked = true;

  state.lastPlayerChoice = playerChoice;

  // Highlight chosen button
  document.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('selected'));
  const chosenBtn = document.querySelector(`.choice-btn[data-choice="${playerChoice}"]`);
  if (chosenBtn) chosenBtn.classList.add('selected');

  // CPU "thinking" animation
  showCpuThinking(() => {
    const cpuChoice = getRandomChoice();
    resolveRound(playerChoice, cpuChoice);
  });
}

// ── Set Difficulty ────────────────────────────
function setDifficulty(val) {
  state.difficulty = parseInt(val);
  const d = DIFFICULTY[state.difficulty];
  const label = document.getElementById('diffLabel');
  const fill = document.getElementById('sliderFill');
  const track = document.querySelector('.slider-track');
  const slider = document.getElementById('diffSlider');
  const cpuIcon = document.querySelector('.cpu-icon');

  // Update label
  label.textContent = d.label;
  label.className = 'diff-label ' + d.cls;

  // Update slider fill & thumb
  fill.className = 'slider-fill ' + d.cls;
  track.className = 'slider-track ' + d.cls;

  // Sync slider value
  if (slider) slider.value = val;

  // Update CPU icon
  if (cpuIcon) cpuIcon.textContent = d.icon;

  // Update CPU label color
  const cpuLabel = document.querySelector('.cpu-label');
  if (cpuLabel) {
    cpuLabel.style.color = d.cls === 'easy' ? '#6bffb8' : d.cls === 'medium' ? '#f5c842' : '#ff6b6b';
  }

  // Update CPU badge in arena
  const badge = document.getElementById('cpuDiffBadge');
  if (badge) {
    badge.textContent = d.label;
    badge.className = 'diff-badge ' + d.cls;
  }
}

function getSmartCpuChoice(playerChoice) {
  const choices = ['stone', 'paper', 'scissors'];
  const d = DIFFICULTY[state.difficulty];

  // On Easy: always random
  if (state.difficulty === 0) {
    return choices[Math.floor(Math.random() * 3)];
  }

  // On Medium/Hard: sometimes cheat (pick what beats player)
  if (Math.random() < d.cheatChance && state.lastPlayerChoice) {
    // Find what beats the player's last choice
    const beater = choices.find(c => RULES[c].beats === state.lastPlayerChoice);
    return beater || choices[Math.floor(Math.random() * 3)];
  }

  return choices[Math.floor(Math.random() * 3)];
}

function getRandomChoice() {
  return getSmartCpuChoice(state.lastPlayerChoice);
}

// ── CPU Thinking Animation ────────────────────
function showCpuThinking(callback) {
  const emoji2 = document.getElementById('emoji2');
  const choices = ['stone', 'paper', 'scissors'];
  let flashes = 0;
  const interval = setInterval(() => {
    emoji2.textContent = EMOJIS[choices[flashes % 3]];
    emoji2.style.transform = 'scale(1.2)';
    setTimeout(() => { emoji2.style.transform = 'scale(1)'; }, 100);
    flashes++;
    if (flashes >= 9) {
      clearInterval(interval);
      callback();
    }
  }, 90);
}

// ── Resolve Round ─────────────────────────────
function resolveRound(p1, p2) {
  const emoji1 = document.getElementById('emoji1');
  const emoji2 = document.getElementById('emoji2');
  const display1 = document.getElementById('display1');
  const display2 = document.getElementById('display2');
  const resultRing = document.getElementById('resultRing');
  const resultText = document.getElementById('resultText');
  const resultDetail = document.getElementById('resultDetail');

  // Set emojis
  emoji1.textContent = EMOJIS[p1];
  emoji2.textContent = EMOJIS[p2];

  // Shake animation
  emoji1.classList.add('shake');
  emoji2.classList.add('shake');
  setTimeout(() => {
    emoji1.classList.remove('shake');
    emoji2.classList.remove('shake');
  }, 500);

  let result, detail, rowClass;

  if (p1 === p2) {
    result = 'draw';
    detail = "It's a tie!";
    rowClass = 'row-draw';
    // Draw — auto reset after 1.5s
    resultRing.className = 'result-ring draw';
    resultText.textContent = '🤝 DRAW';
    resultDetail.textContent = detail;
    display1.className = 'player-display glow-draw';
    display2.className = 'player-display glow-draw';
    addHistory(p1, p2, 'DRAW', rowClass, '🤝');
    setTimeout(() => {
      clearRoundUI();
    }, 1500);
    state.locked = false;
    return;
  }

  if (RULES[p1].beats === p2) {
    // Player 1 wins
    result = 'win';
    detail = RULES[p1].msg;
    rowClass = 'row-win';
    state.score1++;
    resultRing.className = 'result-ring win';
    resultText.textContent = '🎉 P1 WINS';
    resultDetail.textContent = detail;
    display1.className = 'player-display glow-win';
    display2.className = 'player-display glow-lose';
    addHistory(p1, p2, 'P1 WINS', rowClass, '🏅');
    animateScore('score1', 'scoreCard1');
  } else {
    // CPU wins
    result = 'lose';
    detail = RULES[p2].msg;
    rowClass = 'row-lose';
    state.score2++;
    resultRing.className = 'result-ring lose';
    resultText.textContent = '🤖 CPU WINS';
    resultDetail.textContent = detail;
    display1.className = 'player-display glow-lose';
    display2.className = 'player-display glow-win';
    addHistory(p1, p2, 'CPU WINS', rowClass, '🤖');
    animateScore('score2', 'scoreCard2');
  }

  state.round++;
  document.getElementById('roundNum').textContent = state.round;
  updateScoreValues();
  updateLeaderBadge();
  checkMatchWinner();

  setTimeout(() => {
    state.locked = false;
  }, 500);
}

// ── Check Match Winner ────────────────────────
function checkMatchWinner() {
  if (state.score1 >= state.winsNeeded) {
    setTimeout(() => showCongrats('Player 1', 1), 600);
  } else if (state.score2 >= state.winsNeeded) {
    setTimeout(() => showCongrats('CPU', 2), 600);
  }
}

// ── Show Congrats ─────────────────────────────
function showCongrats(winner, player) {
  const overlay = document.getElementById('congratsOverlay');
  const title = document.getElementById('congratsTitle');
  const sub = document.getElementById('congratsSub');
  const scoreEl = document.getElementById('congratsScore');

  title.textContent = 'Congratulations!';
  sub.textContent = `🏆 ${winner} Wins the Match!`;
  scoreEl.textContent = `${state.score1} — ${state.score2}`;

  overlay.classList.add('active');
  spawnConfetti();
  state.locked = true;
}

// ── Confetti ──────────────────────────────────
function spawnConfetti() {
  const container = document.getElementById('confettiContainer');
  container.innerHTML = '';
  const pieces = 60;
  for (let i = 0; i < pieces; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 30}%;
      background: ${COLORS[Math.floor(Math.random() * COLORS.length)]};
      width: ${Math.random() * 10 + 6}px;
      height: ${Math.random() * 10 + 6}px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      animation: confettiFall ${Math.random() * 1.5 + 1}s ${Math.random() * 1}s linear forwards;
    `;
    container.appendChild(piece);
  }
}

// ── History Row ───────────────────────────────
function addHistory(p1Choice, p2Choice, resultLabel, rowClass, icon) {
  const log = document.getElementById('historyLog');
  const empty = log.querySelector('.history-empty');
  if (empty) empty.remove();

  const roundNum = state.round;
  const row = document.createElement('div');
  row.className = `history-row ${rowClass}`;

  const resultClass = rowClass === 'row-win' ? 'win' : rowClass === 'row-lose' ? 'lose' : 'draw';
  row.innerHTML = `
    <span class="history-round">RD ${roundNum}</span>
    <span class="history-choices">
      ${EMOJIS[p1Choice]} <span class="history-separator">VS</span> ${EMOJIS[p2Choice]}
    </span>
    <span class="history-result ${resultClass}">${icon} ${resultLabel}</span>
  `;
  log.prepend(row);
}

// ── Animate Score ─────────────────────────────
function animateScore(scoreId, cardId) {
  const el = document.getElementById(scoreId);
  const card = document.getElementById(cardId);
  el.classList.add('score-pop');
  card.classList.add('winning');
  setTimeout(() => {
    el.classList.remove('score-pop');
  }, 500);
}

// ── Update UI ─────────────────────────────────
function updateUI() {
  updateScoreValues();
  updateLeaderBadge();
  document.getElementById('bestOf').textContent = state.bestOf;
  document.getElementById('roundNum').textContent = state.round;
}

function updateScoreValues() {
  document.getElementById('score1').textContent = state.score1;
  document.getElementById('score2').textContent = state.score2;
}

function updateLeaderBadge() {
  const badge1 = document.getElementById('badge1');
  const badge2 = document.getElementById('badge2');
  const card1 = document.getElementById('scoreCard1');
  const card2 = document.getElementById('scoreCard2');
  badge1.textContent = '';
  badge2.textContent = '';
  card1.classList.remove('winning');
  card2.classList.remove('winning');
  if (state.score1 > state.score2) {
    badge1.textContent = '👑';
    card1.classList.add('winning');
  } else if (state.score2 > state.score1) {
    badge2.textContent = '👑';
    card2.classList.add('winning');
  }
}

// ── Clear Round UI ────────────────────────────
function clearRoundUI() {
  document.getElementById('emoji1').textContent = '❓';
  document.getElementById('emoji2').textContent = '❓';
  document.getElementById('display1').className = 'player-display';
  document.getElementById('display2').className = 'player-display';
  document.getElementById('resultRing').className = 'result-ring';
  document.getElementById('resultText').textContent = 'Choose!';
  document.getElementById('resultDetail').textContent = '';
  document.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('selected'));
}

// ── Reset Game (scores only, keep history) ────
function resetGame() {
  state.score1 = 0;
  state.score2 = 0;
  state.round = 1;
  state.locked = false;
  document.getElementById('roundNum').textContent = 1;
  clearRoundUI();
  updateUI();
  document.getElementById('historyLog').innerHTML = `<div class="history-empty">No rounds played yet. Make your first move!</div>`;
  document.getElementById('congratsOverlay').classList.remove('active');
}

// ── New Game (full reset) ──────────────────────
function newGame() {
  resetGame();
  document.getElementById('congratsOverlay').classList.remove('active');
}

// game.js — QUADLE core game logic

'use strict';

/* ──────────────────────────────────────────────────────
   Constants
────────────────────────────────────────────────────── */
const WORD_LENGTH = 4;
const MAX_GUESSES = 6;

const KEYBOARD_ROWS = [
  ['q','w','e','r','t','y','u','i','o','p'],
  ['a','s','d','f','g','h','j','k','l'],
  ['Enter','z','x','c','v','b','n','m','⌫'],
];

/* ──────────────────────────────────────────────────────
   State
────────────────────────────────────────────────────── */
let targetWord    = '';
let currentRow    = 0;
let currentCol    = 0;
let currentGuess  = [];
let gameOver      = false;
let shareText     = '';

const keyStates   = {}; // letter → 'green' | 'yellow' | 'red'

/* ──────────────────────────────────────────────────────
   Storage helpers
────────────────────────────────────────────────────── */
function loadStats() {
  return JSON.parse(localStorage.getItem('quadle-stats') || JSON.stringify({
    played: 0, wins: 0, streak: 0, maxStreak: 0,
    distribution: { 1:0, 2:0, 3:0, 4:0, 5:0, 6:0 }
  }));
}

function saveStats(s) {
  localStorage.setItem('quadle-stats', JSON.stringify(s));
}

/* ──────────────────────────────────────────────────────
   Word selection — daily deterministic pick
────────────────────────────────────────────────────── */
function getTodayWord() {
  // Use day-based seed so word changes each day
  const epoch  = new Date('2025-01-01').getTime();
  const dayIdx = Math.floor((Date.now() - epoch) / 86_400_000);
  return ANSWERS[((dayIdx % ANSWERS.length) + ANSWERS.length) % ANSWERS.length];
}

/* ──────────────────────────────────────────────────────
   Board initialisation
────────────────────────────────────────────────────── */
function buildBoard() {
  const board = document.getElementById('game-board');
  board.innerHTML = '';
  for (let r = 0; r < MAX_GUESSES; r++) {
    const row = document.createElement('div');
    row.classList.add('tile-row');
    row.id   = `row-${r}`;
    row.setAttribute('role', 'row');
    for (let c = 0; c < WORD_LENGTH; c++) {
      const tile = document.createElement('div');
      tile.classList.add('tile');
      tile.id   = `tile-${r}-${c}`;
      tile.setAttribute('role', 'gridcell');
      tile.setAttribute('aria-label', 'empty');
      row.appendChild(tile);
    }
    board.appendChild(row);
  }
}

function buildKeyboard() {
  KEYBOARD_ROWS.forEach((keys, ri) => {
    const row = document.getElementById(`key-row-${ri + 1}`);
    row.innerHTML = '';
    keys.forEach(k => {
      const btn = document.createElement('button');
      btn.classList.add('key');
      btn.textContent = k;
      btn.dataset.key = k;
      btn.id = `key-${k === 'Enter' ? 'enter' : k === '⌫' ? 'backspace' : k}`;
      if (k === 'Enter' || k === '⌫') btn.classList.add('wide');
      btn.addEventListener('click', () => handleKey(k));
      row.appendChild(btn);
    });
  });
}

/* ──────────────────────────────────────────────────────
   Tile helpers
────────────────────────────────────────────────────── */
function getTile(r, c) {
  return document.getElementById(`tile-${r}-${c}`);
}

function setTileLetter(r, c, letter) {
  const tile = getTile(r, c);
  tile.textContent = letter.toUpperCase();
  tile.setAttribute('aria-label', letter);
  tile.classList.toggle('filled', letter !== '');
}

/* ──────────────────────────────────────────────────────
   Input handling
────────────────────────────────────────────────────── */
function handleKey(key) {
  if (gameOver) return;

  if (key === 'Enter') {
    submitGuess();
  } else if (key === '⌫' || key === 'Backspace') {
    deleteLetter();
  } else if (/^[a-zA-Z]$/.test(key)) {
    addLetter(key.toLowerCase());
  }
}

function addLetter(letter) {
  if (currentCol >= WORD_LENGTH) return;
  currentGuess[currentCol] = letter;
  setTileLetter(currentRow, currentCol, letter);
  currentCol++;
}

function deleteLetter() {
  if (currentCol <= 0) return;
  currentCol--;
  currentGuess[currentCol] = '';
  setTileLetter(currentRow, currentCol, '');
}

/* ──────────────────────────────────────────────────────
   Guess evaluation
────────────────────────────────────────────────────── */
function evaluateGuess(guess, target) {
  // Returns array of { letter, status } where status ∈ 'green'|'yellow'|'red'
  const result   = Array(WORD_LENGTH).fill(null);
  const tArr     = target.split('');
  const remaining = [...tArr];

  // First pass: greens
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === tArr[i]) {
      result[i] = { letter: guess[i], status: 'green' };
      remaining[i] = null;
    }
  }

  // Second pass: yellows and reds
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i]) continue; // already green
    const idx = remaining.indexOf(guess[i]);
    if (idx !== -1) {
      result[i] = { letter: guess[i], status: 'yellow' };
      remaining[idx] = null;
    } else {
      result[i] = { letter: guess[i], status: 'red' };
    }
  }

  return result;
}

/* ──────────────────────────────────────────────────────
   Tile reveal with stagger animation
────────────────────────────────────────────────────── */
function revealRow(rowIndex, result, onComplete) {
  const FLIP_DURATION  = 500; // ms per tile
  const STAGGER        = 280; // ms between tiles

  result.forEach((res, colIndex) => {
    const tile = getTile(rowIndex, colIndex);
    const delay = colIndex * STAGGER;

    setTimeout(() => {
      tile.classList.add('flip');

      // Apply color class at half-flip point
      setTimeout(() => {
        tile.classList.remove('filled');
        tile.classList.add(res.status);
      }, FLIP_DURATION / 2);

    }, delay);
  });

  // Fire callback after all tiles revealed
  const totalTime = (WORD_LENGTH - 1) * STAGGER + FLIP_DURATION + 50;
  setTimeout(onComplete, totalTime);
}

/* ──────────────────────────────────────────────────────
   Keyboard colour update
────────────────────────────────────────────────────── */
const STATE_PRIORITY = { green: 3, yellow: 2, red: 1 };

function updateKeyboard(result) {
  result.forEach(({ letter, status }) => {
    const current = keyStates[letter];
    if (!current || STATE_PRIORITY[status] > STATE_PRIORITY[current]) {
      keyStates[letter] = status;
      const btn = document.getElementById(`key-${letter}`);
      if (btn) {
        btn.classList.remove('green', 'yellow', 'red');
        btn.classList.add(status);
      }
    }
  });
}

/* ──────────────────────────────────────────────────────
   Share text builder
────────────────────────────────────────────────────── */
function buildShareText(guesses, won) {
  const emojis = { green: '🟩', yellow: '🟨', red: '🟥' };
  const header = `QUADLE ${won ? currentRow : 'X'}/${MAX_GUESSES}\n`;
  const board  = guesses.map(g =>
    g.map(({ status }) => emojis[status]).join('')
  ).join('\n');
  return header + board;
}

/* ──────────────────────────────────────────────────────
   Submit guess
────────────────────────────────────────────────────── */
const guessHistory = []; // array of evaluated results for sharing

function submitGuess() {
  if (currentCol < WORD_LENGTH) {
    showToast('Not enough letters');
    shakeRow(currentRow);
    return;
  }

  const guessStr = currentGuess.join('');

  if (!VALID_GUESSES.has(guessStr) && !ANSWERS.includes(guessStr)) {
    showToast('Not in word list');
    shakeRow(currentRow);
    return;
  }

  const result = evaluateGuess(currentGuess, targetWord);
  guessHistory.push(result);
  const rowEl = document.getElementById(`row-${currentRow}`);

  revealRow(currentRow, result, () => {
    updateKeyboard(result);

    const won = result.every(r => r.status === 'green');

    if (won) {
      shareText = buildShareText(guessHistory, true);
      rowEl.classList.add('win');
      updateStats(true, currentRow + 1);
      setTimeout(() => showResult(true), 800);
      gameOver = true;
    } else if (currentRow === MAX_GUESSES - 1) {
      shareText = buildShareText(guessHistory, false);
      updateStats(false, 0);
      setTimeout(() => showResult(false), 600);
      gameOver = true;
    } else {
      currentRow++;
      currentCol = 0;
      currentGuess = [];
    }
  });
}

/* ──────────────────────────────────────────────────────
   Stats update
────────────────────────────────────────────────────── */
function updateStats(won, guessCount) {
  const s = loadStats();
  s.played++;
  if (won) {
    s.wins++;
    s.streak++;
    s.maxStreak = Math.max(s.streak, s.maxStreak);
    s.distribution[guessCount] = (s.distribution[guessCount] || 0) + 1;
  } else {
    s.streak = 0;
  }
  saveStats(s);
}

/* ──────────────────────────────────────────────────────
   Result modal
────────────────────────────────────────────────────── */
function showResult(won) {
  const modal   = document.getElementById('result-modal');
  const emoji   = document.getElementById('result-emoji');
  const title   = document.getElementById('result-title');
  const reveal  = document.getElementById('answer-reveal');

  const winEmojis   = ['🎉','🏆','🌟','🎊','🔥','✨'];
  const winMessages = ['Genius!','Magnificent!','Impressive!','Splendid!','Great!','Phew!'];
  const loseEmojis  = ['😞','💔'];

  if (won) {
    emoji.textContent = winEmojis[Math.min(currentRow, winEmojis.length - 1)];
    title.textContent = winMessages[Math.min(currentRow, winMessages.length - 1)];
  } else {
    emoji.textContent = loseEmojis[Math.floor(Math.random() * loseEmojis.length)];
    title.textContent = 'Better luck next time!';
  }

  reveal.textContent = targetWord.toUpperCase();
  modal.removeAttribute('hidden');
}

/* ──────────────────────────────────────────────────────
   Shake row animation
────────────────────────────────────────────────────── */
function shakeRow(r) {
  const row = document.getElementById(`row-${r}`);
  row.classList.remove('shake');
  void row.offsetWidth; // reflow
  row.classList.add('shake');
  row.addEventListener('animationend', () => row.classList.remove('shake'), { once: true });
}

/* ──────────────────────────────────────────────────────
   Toast notification
────────────────────────────────────────────────────── */
function showToast(msg, duration = 1600) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.classList.add('toast');
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, duration);
}

/* ──────────────────────────────────────────────────────
   Stats modal
────────────────────────────────────────────────────── */
function populateStats() {
  const s = loadStats();
  document.getElementById('stat-played').textContent   = s.played;
  document.getElementById('stat-winpct').textContent   = s.played ? Math.round((s.wins / s.played) * 100) : 0;
  document.getElementById('stat-streak').textContent   = s.streak;
  document.getElementById('stat-maxstreak').textContent= s.maxStreak;

  const distEl  = document.getElementById('dist-bars');
  distEl.innerHTML = '';
  const maxVal  = Math.max(1, ...Object.values(s.distribution));

  for (let i = 1; i <= MAX_GUESSES; i++) {
    const count = s.distribution[i] || 0;
    const pct   = Math.round((count / maxVal) * 100);
    const row   = document.createElement('div');
    row.classList.add('dist-row');
    row.innerHTML = `
      <span>${i}</span>
      <div class="dist-bar-wrap">
        <div class="dist-bar" style="width:${Math.max(pct, 4)}%">${count}</div>
      </div>`;
    distEl.appendChild(row);
  }
}

/* ──────────────────────────────────────────────────────
   Share functionality
────────────────────────────────────────────────────── */
function doShare() {
  if (!shareText) { showToast('Finish the game first!'); return; }
  if (navigator.clipboard) {
    navigator.clipboard.writeText(shareText).then(() => showToast('Copied to clipboard! 📋'));
  } else {
    showToast(shareText);
  }
}

/* ──────────────────────────────────────────────────────
   New game (random word for play-again)
────────────────────────────────────────────────────── */
function startNewGame() {
  targetWord   = ANSWERS[Math.floor(Math.random() * ANSWERS.length)];
  currentRow   = 0;
  currentCol   = 0;
  currentGuess = [];
  gameOver     = false;
  shareText    = '';
  guessHistory.length = 0;
  Object.keys(keyStates).forEach(k => delete keyStates[k]);

  // Reset keyboard colours
  document.querySelectorAll('.key').forEach(b => {
    b.classList.remove('green', 'yellow', 'red');
  });

  buildBoard();
  document.getElementById('result-modal').setAttribute('hidden', '');
}

/* ──────────────────────────────────────────────────────
   Particle background
────────────────────────────────────────────────────── */
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  const ctx    = canvas.getContext('2d');
  let   W, H, particles;

  const COLORS = ['#818cf8','#c084fc','#22c55e','#eab308','#ef4444'];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = Array.from({ length: 55 }, () => ({
      x:    Math.random() * W,
      y:    Math.random() * H,
      r:    Math.random() * 2.5 + 0.5,
      vx:   (Math.random() - 0.5) * 0.4,
      vy:   (Math.random() - 0.5) * 0.4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.5 + 0.1,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();
  window.addEventListener('resize', () => { resize(); createParticles(); });
}

/* ──────────────────────────────────────────────────────
   Event listeners
────────────────────────────────────────────────────── */
function bindEvents() {
  // Physical keyboard
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    handleKey(e.key === 'Backspace' ? 'Backspace' : e.key);
  });

  // Help modal
  document.getElementById('btn-help').addEventListener('click', () => {
    document.getElementById('help-modal').removeAttribute('hidden');
  });
  document.getElementById('close-help').addEventListener('click', () => {
    document.getElementById('help-modal').setAttribute('hidden', '');
  });
  document.getElementById('help-modal').addEventListener('click', e => {
    if (e.target === document.getElementById('help-modal'))
      document.getElementById('help-modal').setAttribute('hidden', '');
  });

  // Stats modal
  document.getElementById('btn-stats').addEventListener('click', () => {
    populateStats();
    document.getElementById('stats-modal').removeAttribute('hidden');
  });
  document.getElementById('close-stats').addEventListener('click', () => {
    document.getElementById('stats-modal').setAttribute('hidden', '');
  });
  document.getElementById('stats-modal').addEventListener('click', e => {
    if (e.target === document.getElementById('stats-modal'))
      document.getElementById('stats-modal').setAttribute('hidden', '');
  });

  // Share buttons
  document.getElementById('btn-share').addEventListener('click', doShare);
  document.getElementById('btn-share-result').addEventListener('click', doShare);

  // New game
  document.getElementById('btn-new-game').addEventListener('click', startNewGame);
}

/* ──────────────────────────────────────────────────────
   Boot
────────────────────────────────────────────────────── */
function init() {
  targetWord = getTodayWord();
  buildBoard();
  buildKeyboard();
  bindEvents();
  initParticles();

  // Show help on very first visit
  if (!localStorage.getItem('quadle-visited')) {
    localStorage.setItem('quadle-visited', '1');
    setTimeout(() => document.getElementById('help-modal').removeAttribute('hidden'), 500);
  }
}

document.addEventListener('DOMContentLoaded', init);

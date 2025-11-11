const board = document.querySelector('.board');
const blockHeight = 50;
const blockWidth = 50;
const startBtn = document.querySelector('.btn-start');
const modal = document.querySelector('.modal');
const startGameModal = document.querySelector('.start-game');
const gameOverModal = document.querySelector('.game-over');
const restartBtn = document.querySelector('.btn-restart');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const timeElement = document.getElementById('time');

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

let intervalId = null;
let timeIntervalId = null;
let food = { x: Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols) };
let score = 0;
let highScore = Number(localStorage.getItem('highscore')) || 0;
if (highScoreElement) highScoreElement.textContent = highScore;
let time = '00-00';

const blocks = [];
let snake = [{ x: 1, y: 3 }];
let direction = 'down';

for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement('div');
    block.classList.add('block');
    board.appendChild(block);
    blocks[`${row}-${col}`] = block;
  }
}

function gameOver() {
  clearInterval(intervalId);
  clearInterval(timeIntervalId);
  if (modal) modal.style.display = 'flex';
  if (startGameModal) startGameModal.style.display = 'none';
  if (gameOverModal) gameOverModal.style.display = 'flex';
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('highscore', String(highScore));
    if (highScoreElement) highScoreElement.textContent = highScore;
  }
}

function clearAllBlocks() {
  for (let key in blocks) {
    const el = blocks[key];
    if (!el) continue;
    el.classList.remove('fill', 'head', 'food');
  }
}

function render() {
  let head = null;
  const h = snake[0];
  if (direction === 'left') head = { x: h.x, y: h.y - 1 };
  else if (direction === 'right') head = { x: h.x, y: h.y + 1 };
  else if (direction === 'down') head = { x: h.x + 1, y: h.y };
  else head = { x: h.x - 1, y: h.y };

  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
    return gameOver();
  }

  if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
    return gameOver();
  }

  const ate = head.x === food.x && head.y === food.y;

  if (ate) {
    do {
      food = { x: Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols) };
    } while (snake.some(seg => seg.x === food.x && seg.y === food.y));
    snake.unshift(head);
    score += 1;
    if (scoreElement) scoreElement.textContent = score;
  } else {
    snake.unshift(head);
    snake.pop();
  }

  clearAllBlocks();

  const foodKey = `${food.x}-${food.y}`;
  if (blocks[foodKey]) blocks[foodKey].classList.add('food');

  snake.forEach((segment, idx) => {
    const key = `${segment.x}-${segment.y}`;
    const el = blocks[key];
    if (!el) return;
    if (idx === 0) el.classList.add('head');
    else el.classList.add('fill');
  });
}

function startIntervals() {
  clearInterval(intervalId);
  clearInterval(timeIntervalId);
  intervalId = setInterval(render, 300);
  timeIntervalId = setInterval(() => {
    let [min, sec] = time.split('-').map(Number);
    if (isNaN(min)) min = 0;
    if (isNaN(sec)) sec = 0;
    if (sec === 59) { min += 1; sec = 0; } else { sec += 1; }
    time = `${String(min).padStart(2, '0')}-${String(sec).padStart(2, '0')}`;
    if (timeElement) timeElement.textContent = time;
  }, 1000);
}

startBtn.addEventListener('click', () => {
  if (modal) modal.style.display = 'none';
  clearInterval(intervalId);
  clearInterval(timeIntervalId);
  render();
  startIntervals();
});

restartBtn.addEventListener('click', () => {
  clearInterval(intervalId);
  clearInterval(timeIntervalId);
  direction = 'down';
  score = 0;
  if (scoreElement) scoreElement.textContent = score;
  time = '00-00';
  if (timeElement) timeElement.textContent = time;
  blocks[`${food.x}-${food.y}`]?.classList.remove('food');
  snake.forEach(seg => blocks[`${seg.x}-${seg.y}`]?.classList.remove('fill', 'head'));
  if (modal) modal.style.display = 'none';
  snake = [{ x: 1, y: 3 }];
  food = { x: Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols) };
  render();
  startIntervals();
});

document.addEventListener('keydown', event => {
  if (event.key === 'ArrowUp' && direction !== 'down') direction = 'up';
  else if (event.key === 'ArrowRight' && direction !== 'left') direction = 'right';
  else if (event.key === 'ArrowDown' && direction !== 'up') direction = 'down';
  else if (event.key === 'ArrowLeft' && direction !== 'right') direction = 'left';
});

render();

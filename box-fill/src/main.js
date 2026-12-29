import { config } from './config.js';
import { Grid } from './grid.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080;
canvas.height = 1920;
const ctx = canvas.getContext('2d');

const grid = new Grid(config.gridCols, config.gridRows);
const effects = new Effects(canvas);

const cellSize = Math.floor((canvas.width - 80) / config.gridCols);
const gridPx = config.gridCols * cellSize;
const offsetX = (canvas.width - gridPx) / 2;
const offsetY = 200;

let wins = parseInt(localStorage.getItem('boxfill_wins') || '0', 10);
let winTarget = config.winTarget;
let winAnimating = false;
let statusText = 'disconnected';

const statusEl = document.getElementById('status');
const winsEl = document.getElementById('wins');
const legendEl = document.getElementById('legend');
const muteBtn = document.getElementById('mute');

function updateUI() {
  if (statusEl) statusEl.textContent = statusText;
  if (winsEl) winsEl.textContent = `Wins: ${wins} / ${winTarget}`;
}

const ws = new WsClient(config, {
  onStatus(s) { statusText = s; updateUI(); },
  let lastPop = 0;
  let toastPending = 0;
  onGift({ name, count, user }) {
    if (!ws.canAct(user)) return;
    const units = (config.giftMap[name] || 1) * Math.max(1, count || 1);
    const color = config.colors[name] || '#ffffff';
    const filled = grid.fillRandom(units, user, color);
    if (filled > 0) {
      const now = Date.now();
      if (now - lastPop > 150) { effects.pop(); lastPop = now; }
      toastPending += filled;
      effects.toast(`${user} +${toastPending} (${name})`);
      setTimeout(() => { toastPending = 0; }, 800);
    }
    checkWin(user);
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!bomb') {
      if (grid.filledCount === 0) return;
      if (!ws.canAct(user)) return;
      const removed = grid.bomb(2);
      if (removed > 0) { effects.boom(); effects.toast(`${user} bombed ${removed}`); }
    }
  },
  onLike({ user }) { /* optional +1 */ },
});

ws.start();

function checkWin(lastGifter) {
  if (winAnimating) return;
  if (!grid.isFull()) return;
  winAnimating = true;
  wins++;
  localStorage.setItem('boxfill_wins', String(wins));
  updateUI();
  effects.confetti();
  effects.fanfare();
  effects.toast(`WIN! by ${lastGifter}`);
  setTimeout(() => {
    grid.reset();
    winAnimating = false;
  }, 3000);
}

if (muteBtn) {
  muteBtn.addEventListener('click', () => {
    effects.setMute(!effects.muted);
    muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute';
  });
}

// legend
if (legendEl) {
  legendEl.innerHTML = Object.entries(config.giftMap)
    .map(([k, v]) => `<div><span style="color:${config.colors[k]}">■</span> ${k}: +${v} sel</div>`).join('')
    + '<div>!bomb: hapus 2 sel</div>';
}

let last = performance.now();
function loop(now) {
  const dt = now - last;
  last = now;
  ctx.fillStyle = '#0f0f1e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // title
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BOX FILL', canvas.width / 2, 80);
  ctx.font = '24px sans-serif';
  ctx.fillText(`${grid.filledCount} / ${grid.total}`, canvas.width / 2, 120);

  grid.render(ctx, cellSize, offsetX, offsetY);
  effects.updateParticles();
  effects.renderParticles(ctx);

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

updateUI();
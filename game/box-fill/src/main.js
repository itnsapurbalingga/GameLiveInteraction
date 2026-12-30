import { config } from './config.js';
import { Grid } from './grid.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080;
canvas.height = 1920;
const ctx = canvas.getContext('2d');
const background = new Image();
background.src = new URL('../assets/box-fill-nebula.svg', import.meta.url).href;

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

let lastPop = 0;
let toastPending = 0;

const ws = new WsClient(config, {
  onStatus(s) { statusText = s; updateUI(); },
  onGift({ name, count: _count, user }) {
    if (!ws.canAct(user)) return;
    const units = (config.giftMap[name] || 1) * Math.min(100, Math.max(1, Math.floor(Number(_count)) || 1));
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
  onLike({ _user }) { /* optional +1 */ },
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

function loop(_now) {
  ctx.fillStyle = '#0f0f1e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (background.complete && background.naturalWidth) {
    ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
  }

  // title
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = '#a56bff';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#fff';
  ctx.font = '900 58px sans-serif';
  ctx.fillText('BOX FILL', canvas.width / 2, 78);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#b9c8ee';
  ctx.font = '20px sans-serif';
  ctx.fillText('KIRIM GIFT UNTUK MENGISI GRID', canvas.width / 2, 116);

  const progress = grid.filledCount / grid.total;
  const barX = offsetX + 80;
  const barY = 145;
  const barWidth = gridPx - 160;
  ctx.fillStyle = 'rgba(8, 12, 30, .8)';
  ctx.fillRect(barX, barY, barWidth, 14);
  if (progress > 0) {
    const barGradient = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
    barGradient.addColorStop(0, '#8a5cff');
    barGradient.addColorStop(1, '#54e7f5');
    ctx.fillStyle = barGradient;
    ctx.fillRect(barX, barY, barWidth * progress, 14);
  }
  ctx.fillStyle = '#e9edff';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText(`${grid.filledCount} / ${grid.total} SEL`, canvas.width / 2, 187);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(165, 190, 255, .2)';
  ctx.lineWidth = 2;
  ctx.strokeRect(offsetX - 8, offsetY - 8, gridPx + 16, gridPx + 16);
  ctx.restore();

  grid.render(ctx, cellSize, offsetX, offsetY);
  effects.updateParticles();
  effects.renderParticles(ctx);

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

updateUI();
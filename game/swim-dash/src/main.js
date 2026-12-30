import { config } from './config.js';
import { Arena } from './arena.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const arena = new Arena(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('swimdash_wins') || '0', 10);
let winTarget = config.winTarget;
let handled = false;
let statusText = 'disconnected';

const statusEl = document.getElementById('status');
const winsEl = document.getElementById('wins');
const muteBtn = document.getElementById('mute');

function updateUI() {
  if (statusEl) statusEl.textContent = statusText;
  if (winsEl) winsEl.textContent = `Wins: ${wins} / ${winTarget}`;
}

const ws = new WsClient(config, {
  onStatus(s) { statusText = s; updateUI(); },
  onGift({ name, count, user }) {
    if (!ws.canAct(user)) return;
    const tier = config.giftMap[name] || 'small';
    const n = Math.min(100, Math.max(1, Math.floor(Number(count)) || 1));
    if (tier === 'small') {
      // pick random swimmer
      const i = Math.floor(Math.random() * 4);
      arena.addKetukan(i, n);
      effects.toast(`${user}: +${n} ketukan ${i+1}`);
    }
    else if (tier === 'mid') {
      for (let i = 0; i < 4; i++) arena.addKetokan(i, n);
      effects.toast(`${user}: +${n} ketukan semua`);
    }
    else if (tier === 'big') {
      // troll: add to all opponents
      for (let i = 0; i < 4; i++) {
        const o = Math.floor(Math.random() * 4);
        if (o !== Math.floor(Math.random() * 4)) arena.addKetukan(o, n);
      }
      effects.toast(`${user}: troll lawan!`);
    }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim();
    if (t === '!1' || t === '!2' || t === '!3' || t === '!4') {
      if (!ws.canAct(user)) return;
      const idx = parseInt(t.slice(-1)) - 1;
      arena.addKetukan(idx, 2);
      effects.toast(`${user}: ketukan ${t}`);
    }
  },
  onLike() {
    const i = Math.floor(Math.random() * 4);
    arena.addKetukan(i, 1);
  },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  arena.update(dt);
  arena.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if (arena.state === 'won' && !handled) {
    handled = true; wins++; localStorage.setItem('swimdash_wins', String(wins)); effects.confetti(); effects.fanfare(); effects.toast(`${arena.winner} WINS!`);
    updateUI();
    setTimeout(() => { handled = false; arena.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
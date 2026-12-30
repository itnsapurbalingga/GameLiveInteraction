import { config } from './config.js';
import { Tower } from './tower.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const tower = new Tower(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('towerstack_wins') || '0', 10);
let winTarget = config.winTarget;
let wonHandled = false;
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
    for (let i = 0; i < n; i++) {
      tower.addBlock(tier === 'small' ? 'small' : tier === 'mid' ? 'mid' : 'big');
    }
    effects.pop();
    effects.toast(`${user}: +${n} block (${tier})`);
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!shake') {
      if (!ws.canAct(user)) return;
      tower.shake();
      effects.boom();
      effects.toast(`${user} shook!`);
    }
  },
  onLike() {
    tower.addBlock('small');
  },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  tower.update(dt);
  tower.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if (tower.state === 'won' && !wonHandled) {
    wonHandled = true;
    wins++;
    localStorage.setItem('towerstack_wins', String(wins));
    updateUI();
    effects.confetti();
    effects.fanfare();
    effects.toast('WIN! Tower stable 30s');
    setTimeout(() => { wonHandled = false; tower.reset(); }, 5000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();

if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
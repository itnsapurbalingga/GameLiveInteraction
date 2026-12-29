import { config } from './config.js';
import { Volcano } from './volcano.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const v = new Volcano(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('volcanowins') || '0', 10);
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
    if (tier === 'small') { v.cool(5); effects.pop(); effects.toast(`${user}: cool 5%`); }
    else if (tier === 'mid') { v.cool(15); effects.toast(`${user}: cool 15%`); }
    else { v.cool(30); effects.toast(`${user}: cool 30%`); }
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!cool') { v.cool(2); },
  },
  onLike({ user }) { effects.toast(`${user}: +1%`); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  v.update(dt);
  v.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if ((v.state === 'won' || v.state === 'lost') && !handled) {
    handled = true; if (v.state === 'won') { wins++; localStorage.setItem('volcanowins', String(wins)); effects.confetti(); effects.fanfare(); effects.toast('SAFE!'); }
    else { effects.boom(); effects.toast('ERUPTION!'); }
    updateUI();
    setTimeout(() => { handled = false; v.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
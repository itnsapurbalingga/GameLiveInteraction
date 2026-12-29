import { config } from './config.js';
import { Darts } from './darts.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const d = new Darts(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('dartswins') || '0', 10);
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
    if (tier === 'small') { effects.pop(); effects.toast(`${user}: aim}`); }
    else if (tier === 'mid') { effects.toast(`${user}: aim assist`); }
    else { effects.toast(`${user}: bullseye!`); }
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!left') { effects.toast(`${user}: left`); }
    else if (t === '!right') { effects.toast(`${user}: right`); }
    else if (t === '!power') { effects.toast(`${user}: power`); }
  },
  onLike({ user }) { effects.toast(`${user}: +1 point`); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  d.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if ((d.state === 'won' || d.state === 'lost') && !handled) {
    handled = true; if (d.state === 'won') { wins++; localStorage.setItem('dartswins', String(wins)); effects.confetti(); effects.fanfare(); effects.toast('WIN!'); }
    else { effects.boom(); effects.toast('LOST!'); }
    updateUI();
    setTimeout(() => { handled = false; d.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
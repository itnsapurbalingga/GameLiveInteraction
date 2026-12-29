import { config } from './config.js';
import { Field } from './field.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const field = new Field(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('mowgrow_wins') || '0', 10);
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
    const tier = config.giftMap[name] || 'trimmer';
    const n = Math.max(1, count || 1);
    if (tier === 'trimmer') { field.mow(n, 1); effects.toast(`${user}: trimmer`); }
    else if (tier === 'mower') { field.mow(n, 2); effects.toast(`${user}: mower`); }
    else if (tier === 'tractor') { field.mow(n, 4); effects.toast(`${user}: tractor`); }
    // troll: if gift name contains troll
    if (name.toLowerCase().includes('troll') || name.toLowerCase().includes('rose2')) {
      field.grow(n * 5);
      effects.toast(`${user}: grass grows!`);
    }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!mow') {
      if (!ws.canAct(user)) return;
      field.mow(1, 1);
    }
  },
  onLike({ user }) { field.mow(1, 0); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  field.update();
  field.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if (field.isFull() && !handled) {
    handled = true; wins++; localStorage.setItem('mowgrow_wins', String(wins)); updateUI();
    effects.confetti(); effects.fanfare(); effects.toast('FULLY MOWED! WIN');
    setTimeout(() => { handled = false; field.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
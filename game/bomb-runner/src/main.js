import { config } from './config.js';
import { Runner } from './runner.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const runner = new Runner(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('bombrunner_wins') || '0', 10);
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
    if (tier === 'small') { runner.addTime(config.smallTime * Math.min(100, Math.max(1, Math.floor(Number(count)) || 1))); effects.toast(`${user} +${config.smallTime}s`); }
    else if (tier === 'mid') { runner.addTime(5 * Math.min(100, Math.max(1, Math.floor(Number(count)) || 1))); effects.toast(`${user} +5s`); }
    else { runner.addTime(config.bigTime * Math.min(100, Math.max(1, Math.floor(Number(count)) || 1))); effects.toast(`${user} +${config.bigTime}s`); }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!hint') {
      if (!ws.canAct(user)) return;
      runner.showHint();
      effects.toast(`${user} hint!`);
    }
  },
  onLike({ _user }) { runner.boost(); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  runner.update(dt);
  runner.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if (runner.state === 'won' && !handled) {
    handled = true; wins++; localStorage.setItem('bombrunner_wins', String(wins)); updateUI();
    effects.confetti(); effects.fanfare(); effects.toast('WIN!');
    setTimeout(() => { handled = false; runner.reset(); }, 4000);
  }
  if (runner.state === 'lost' && !handled) {
    handled = true;
    effects.boom(); effects.toast('BOOM! Lost');
    setTimeout(() => { handled = false; runner.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
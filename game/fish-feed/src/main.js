import { config } from './config.js';
import { Aquarium } from './fish.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const aq = new Aquarium(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('fishfeed_wins') || '0', 10);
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
    if (tier === 'small') aq.addFish(n, false);
    else if (tier === 'mid') aq.addFish(n, false);
    else aq.addFish(1, true);
    effects.pop();
    effects.toast(`${user}: fish!`);
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!feed') { if (!ws.canAct(user)) return; aq.addFish(1, false); }
  },
  onLike({ _user }) { aq.addFish(1, false); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  aq.update(dt);
  aq.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if ((aq.state === 'won' || aq.state === 'lost') && !handled) {
    handled = true;
    if (aq.state === 'won') { wins++; localStorage.setItem('fishfeed_wins', String(wins)); effects.confetti(); effects.fanfare(); effects.toast('WIN!'); }
    else { effects.boom(); effects.toast('LOST!'); }
    updateUI();
    setTimeout(() => { handled = false; aq.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
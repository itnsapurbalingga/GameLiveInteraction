import { config } from './config.js';
import { Arena } from './arena.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const arena = new Arena(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('fireworksshow_wins') || '0', 10);
let handled = false;
let statusText = 'disconnected';

const statusEl = document.getElementById('status');
const winsEl = document.getElementById('wins');
const muteBtn = document.getElementById('mute');

function updateUI() {
  if (statusEl) statusEl.textContent = statusText;
  if (winsEl) winsEl.textContent = `Total: ${arena.totalLaunched}`;
}

const ws = new WsClient(config, {
  onStatus(s) { statusText = s; updateUI(); },
  onGift({ name, _count, user }) {
    if (!ws.canAct(user)) return;
    const tier = config.giftMap[name] || 'small';
    if (tier === 'small') { arena.launchFirework(0); effects.toast(`${user}: fire!`); }
    else if (tier === 'mid') { arena.launchFirework(1); effects.toast(`${user}: mid fire!`); }
    else if (tier === 'big') { arena.launchFirework(2); effects.toast(`${user}: big fire!`); }
    else { /* troll */ effects.toast(`${user}: troll fire!`); }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!fire') {
      if (!ws.canAct(user)) return;
      arena.launchFirework(0);
      effects.toast(`${user}: !fire`);
    }
  },
  onLike({ user }) { arena.launchFirework(0); effects.toast(`${user}: +1 fire`); },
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
    handled = true; wins++; localStorage.setItem('fireworksshow_wins', String(wins)); effects.confetti(); effects.fanfare(); effects.toast('1000 FIREWORKS!');
    updateUI();
    setTimeout(() => { handled = false; arena.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
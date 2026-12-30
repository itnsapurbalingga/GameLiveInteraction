import { config } from './config.js';
import { Arena } from './arena.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const arena = new Arena(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('snakearena_wins') || '0', 10);
let handled = false;
let statusText = 'disconnected';

const statusEl = document.getElementById('status');
const winsEl = document.getElementById('wins');
const muteBtn = document.getElementById('mute');

function updateUI() {
  if (statusEl) statusEl.textContent = statusText;
  if (winsEl) winsEl.textContent = `Wins: ${wins} / open`;
}

const ws = new WsClient(config, {
  onStatus(s) { statusText = s; updateUI(); },
  onGift({ name, count, user }) {
    if (!ws.canAct(user)) return;
    const tier = config.giftMap[name] || 'small';
    const n = Math.min(100, Math.max(1, Math.floor(Number(count)) || 1));
    if (tier === 'small') { const i = Math.floor(Math.random() * 4); arena.addGrowth(i, n); effects.toast(`${user}: +${n} growth ${i+1}`); }
    else if (tier === 'mid') { for (let i = 0; i < 4; i++) arena.addGrowth(i, 1); effects.toast(`${user}: +growth all`); }
    else if (tier === 'big') { const i = Math.floor(Math.random() * 4); arena.addTroll(i); effects.toast(`${user}: troll lawan slow!`); }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim();
    if (t === '!1') { if (!ws.canAct(user)) return; arena.snakes[0].dx = -1; arena.snakes[0].dy = 0; effects.toast(`${user}: snake 1 left`); }
    else if (t === '!2') { if (!ws.canAct(user)) return; arena.snakes[1].dx = 1; arena.snakes[1].dy = 0; effects.toast(`${user}: snake 2 right`); }
    else if (t === '!3') { if (!ws.canAct(user)) return; arena.snakes[2].dx = 0; arena.snakes[2].dy = 1; effects.toast(`${user}: snake 3 down`); }
    else if (t === '!4') { if (!ws.canAct(user)) return; arena.snakes[3].dx = 0; arena.snakes[3].dy = -1; effects.toast(`${user}: snake 4 up`); }
  },
  onLike() { const i = Math.floor(Math.random() * 4); arena.addGrowth(i, 1); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  arena.update(dt);
  arena.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if ((arena.state === 'finished') && !handled) {
    handled = true; wins++; localStorage.setItem('snakearena_wins', String(wins)); effects.confetti(); effects.fanfare(); effects.toast('GAME OVER');
    updateUI();
    setTimeout(() => { handled = false; arena.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
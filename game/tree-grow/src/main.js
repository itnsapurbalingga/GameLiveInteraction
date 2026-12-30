import { config } from './config.js';
import { Arena } from './arena.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const arena = new Arena(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('treegrow_wins') || '0', 10);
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
    if (tier === 'small') { arena.addGrowth(5 * n); effects.toast(`${user}: +5% growth`); }
    else if (tier === 'mid') { arena.addGrowth(20 * n); effects.toast(`${user}: +20% growth`); }
    else if (tier === 'big') { arena.addGrowth(50 * n); effects.toast(`${user}: +50% growth`); }
    else { arena.addTroll(n * 5); effects.toast(`${user}: troll -${n*5}%!`); }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!water') {
      if (!ws.canAct(user)) return;
      arena.addGrowth(10);
      effects.toast(`${user}: +10% water!`);
    }
    else if (t === '!troll') {
      if (!ws.canAct(user)) return;
      arena.addTroll(5);
      effects.toast(`${user}: troll applied`);
    }
  },
  onLike({ user }) { arena.addGrowth(3); effects.toast(`${user}: +3% growth`); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  arena.update(dt);
  arena.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if ((arena.state === 'won' || arena.state === 'lost') && !handled) {
    handled = true; if (arena.state === 'won') { wins++; localStorage.setItem('treegrow_wins', String(wins)); effects.confetti(); effects.fanfare(); effects.toast('WIN: Giant tree!'); }
    else { effects.boom(); effects.toast('LOST: cut down'); }
    updateUI();
    setTimeout(() => { handled = false; arena.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
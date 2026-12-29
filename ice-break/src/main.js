import { config } from './config.js';
import { Arena } from './arena.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const arena = new Arena(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('icebreak_wins') || '0', 10);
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
    const n = Math.max(1, count || 1);
    if (tier === 'small') { arena.addStrike(-n); effects.toast(`${user}: +${n} strike`); }
    else if (tier === 'mid') { arena.addStrike(-n * 3); effects.toast(`${user}: +${n*3} strike`); }
    else if (tier === 'big') { arena.addBroken(n); effects.toast(`${user}: +${n} ice broke`); }
    else { arena.strikes = 0; effects.toast(`${user}: troll strike 0!`); }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!hit') {
      if (!ws.canAct(user)) return;
      arena.addBroken(1);
      effects.toast(`${user}: ice broken +1`);
    }
  },
  onLike({ user }) { arena.strikes = Math.max(0, arena.strikes - 1); effects.toast(`${user}: -1 strike`); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  arena.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if ((arena.broken >= arena.config.winTarget || arena.strikes <= 0) && !handled) {
    handled = true; if (arena.broken >= arena.config.winTarget) { wins++; localStorage.setItem('icebreak_wins', String(wins)); effects.confetti(); effects.fanfare(); effects.toast('HARTA KARUN!'); }
    else { effects.boom(); effects.toast('BOOM! GAME OVER'); }
    updateUI();
    setTimeout(() => { handled = false; arena.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
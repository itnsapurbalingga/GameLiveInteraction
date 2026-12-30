import { config } from './config.js';
import { Arena } from './arena.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const arena = new Arena(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('bowlingblitz_wins') || '0', 10);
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
  onGift({ name, _count, user }) {
    if (!ws.canAct(user)) return;
    const tier = config.giftMap[name] || 'small';
    if (tier === 'small') { arena.addRoll(1); effects.toast(`${user}: 1 pin`); }
    else if (tier === 'mid') { arena.addRoll(3); effects.toast(`${user}: 3 pins`); }
    else if (tier === 'big') { arena.addRoll(10); effects.toast(`${user}: STRIKE!`); }
    else { arena.score = Math.max(0, arena.score - 10); effects.toast(`${user}: troll -10!`); }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!left') { effects.toast(`${user}: aim left`); }
    else if (t === '!right') { effects.toast(`${user}: aim right`); }
    else if (t === '!power') { effects.toast(`${user}: power`); }
  },
  onLike({ _user }) { arena.addRoll(1); },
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
    handled = true; wins++; localStorage.setItem('bowlingblitz_wins', String(wins)); effects.confetti(); effects.fanfare(); effects.toast('PERFECT GAME!');
    updateUI();
    setTimeout(() => { handled = false; arena.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
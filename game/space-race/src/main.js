import { config } from './config.js';
import { Arena } from './arena.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const arena = new Arena(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('space race_wins') || '0', 10);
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
    const team = name.startsWith('R') || name === 'Rose' ? 'red' : 'blue';
    const n = Math.min(100, Math.max(1, Math.floor(Number(count)) || 1));
    if (tier === 'small') { arena.addFuel(team, 5 * n); effects.toast(`${user} (${team}): +5 fuel`); }
    else if (tier === 'mid') { arena.addFuel(team, 20 * n); effects.toast(`${user} (${team}): +20 fuel`); }
    else if (tier === 'big') { arena.addFuel(team, 50 * n); effects.toast(`${user} (${team}): +50 fuel`); }
    else { const other = team === 'red' ? 'blue' : 'red'; arena.addFuel(other, -5 * n); effects.toast(`${user}: troll -5 ${other}`); }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!red') { arena.addFuel('red', 10); effects.toast(`${user}: +10 red fuel`); }
    else if (t === '!blue') { arena.addFuel('blue', 10); effects.toast(`${user}: +10 blue fuel`); }
  },
  onLike() { arena.addFuel('red', 5); arena.addFuel('blue', 5); },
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
    handled = true; wins++; localStorage.setItem('space race_wins', String(wins)); effects.confetti(); effects.fanfare(); effects.toast(`${arena.winner.toUpperCase()} WINS!`);
    updateUI();
    setTimeout(() => { handled = false; arena.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
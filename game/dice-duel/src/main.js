import { config } from './config.js';
import { Arena } from './arena.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const arena = new Arena(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('diceduel_wins') || '0', 10);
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
  onGift({ name, _count, user }) {
    if (!ws.canAct(user)) return;
    const tier = config.giftMap[name] || 'small';
    if (tier === 'small') { arena.rollDice('1'); effects.toast(`${user}: P1 rolls`); }
    else if (tier === 'mid') { arena.rollDice('2'); effects.toast(`${user}: P2 rolls`); }
    else if (tier === 'big') { arena.rollDice('1'); arena.rollDice('2'); effects.toast(`${user}: both roll`); }
    else { /* troll: remove points */ }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!roll') {
      if (!ws.canAct(user)) return;
      arena.rollDice('1');
      effects.toast(`${user}: roll!`);
    }
  },
  onLike({ _user }) { arena.score1 += 1; },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  arena.update(dt);
  arena.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if (arena.state === 'game-over' && !handled) {
    handled = true; if (arena.winner === '1' || arena.winner === '2') { wins++; localStorage.setItem('diceduel_wins', String(wins)); }
    effects.confetti(); effects.fanfare(); effects.toast(arena.winner === 'draw' ? 'DRAW!' : `P${arena.winner} WINS!`);
    updateUI();
    setTimeout(() => { handled = false; arena.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
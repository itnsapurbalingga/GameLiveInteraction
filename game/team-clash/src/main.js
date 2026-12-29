import { config } from './config.js';
import { Arena } from './arena.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const arena = new Arena(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('teamclash_wins') || '0', 10);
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
    // find user's team
    let team = null;
    if (arena.members.red.has(user)) team = 'red';
    else if (arena.members.blue.has(user)) team = 'blue';
    if (!team) return;
    const tier = config.giftMap[name] || 'small';
    const n = Math.max(1, count || 1);
    const dmg = tier === 'small' ? config.smallDmg : tier === 'mid' ? config.midDmg : config.bigDmg;
    arena.attack(team, dmg * n);
    effects.pop();
    effects.toast(`${user} (${team}) attacked ${dmg * n}`);
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!red') { arena.join(user, 'red'); effects.toast(`${user} joined RED`); }
    else if (t === '!blue') { arena.join(user, 'blue'); effects.toast(`${user} joined BLUE`); }
  },
  onLike({ user }) {
    // heal a random team? heal both slightly
    arena.heal('red', config.heal);
    arena.heal('blue', config.heal);
  },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  arena.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if (arena.state === 'finished' && !handled) {
    handled = true; wins++; localStorage.setItem('teamclash_wins', String(wins)); updateUI();
    effects.confetti(); effects.fanfare(); effects.toast(`${arena.winner.toUpperCase()} WINS!`);
    setTimeout(() => { handled = false; arena.reset(); }, 5000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
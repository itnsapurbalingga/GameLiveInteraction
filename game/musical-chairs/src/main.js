import { config } from './config.js';
import { Game } from './game.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const game = new Game(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('musicalchairs_wins') || '0', 10);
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
    if (tier === 'small') game.addChair();
    else if (tier === 'mid') { game.addChair(); game.addChair(); }
    else { game.removeChair(); }
    effects.pop();
    effects.toast(`${user}: ${tier === 'big' ? 'removed chair!' : 'added chair!'}`);
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!join') { game.join(user); effects.toast(`${user} joined`); }
    else if (t === '!sit') {
      if (!ws.canAct(user)) return;
      game.sit(user);
    }
  },
  onLike({ user }) { if (game.phase === 'music') { /* keep music going - extend */ } },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  game.update(dt);
  game.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if (game.phase === 'won' && !handled) {
    handled = true; const winner = game.players[0]?.name || '?';
    wins++; localStorage.setItem('musicalchairs_wins', String(wins)); updateUI();
    effects.confetti(); effects.fanfare(); effects.toast(`WIN: ${winner}`);
    setTimeout(() => { handled = false; game.reset(); }, 5000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
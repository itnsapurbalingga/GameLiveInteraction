import { config } from './config.js';
import { KartRace } from './kart.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const game = new KartRace(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('kartchaos_wins') || '0', 10);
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
    const team = Math.random() < 0.5 ? 'Red' : 'Blue';
    if (tier === 'small') game.boost(team, 2);
    else if (tier === 'mid') game.boost(team, 5);
    else game.item(team, 'banana');
    effects.pop();
    effects.toast(`${user}: ${tier}`);
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!join') effects.toast(`${user} joined`);
  },
  onLike({ _user }) { game.boost('Red', 0.5); game.boost('Blue', 0.5); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  game.update(dt);
  game.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if (game.state === 'won' && !handled) {
    handled = true; wins++; localStorage.setItem('kartchaos_wins', String(wins)); updateUI();
    effects.confetti(); effects.fanfare(); effects.toast(`${game.winner} WINS!`);
    setTimeout(() => { handled = false; game.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
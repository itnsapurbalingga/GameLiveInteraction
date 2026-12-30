import { config } from './config.js';
import { Cabin } from './cabin.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const cabin = new Cabin(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('zombiecabin_wins') || '0', 10);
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
    if (tier === 'small') { for (let i = 0; i < n; i++) cabin.turret(); }
    else if (tier === 'mid') { for (let i = 0; i < n * 3; i++) cabin.turret(); }
    else { cabin.hp = Math.min(100, cabin.hp + 20); }
    if (name?.toLowerCase().includes('boss')) { cabin.spawnZombie(user); }
    effects.pop();
    effects.toast(`${user}: ${tier}`);
  },
  onChat({ text }) {
    const t = text.trim().toLowerCase();
    if (t === '!wave') { cabin.wave = Math.min(config.waves, cabin.wave + 1); cabin.spawnTimer = 0; }
  },
  onLike() { cabin.hp = Math.min(100, cabin.hp + 1); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  cabin.update(dt);
  cabin.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if (cabin.state === 'won' && !handled) {
    handled = true; wins++; localStorage.setItem('zombiecabin_wins', String(wins)); updateUI();
    effects.confetti(); effects.fanfare(); effects.toast('SURVIVED!');
    setTimeout(() => { handled = false; cabin.reset(); }, 4000);
  }
  if (cabin.state === 'lost' && !handled) {
    handled = true; effects.boom(); effects.toast('OVERRUN!');
    setTimeout(() => { handled = false; cabin.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
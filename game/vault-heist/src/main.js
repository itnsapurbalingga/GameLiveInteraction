import { config } from './config.js';
import { Vault } from './vault.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const vault = new Vault(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('vaultheist_wins') || '0', 10);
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
    const amt = tier === 'small' ? config.smallCoin : tier === 'mid' ? config.midCoin : config.bigCoin;
    vault.addCoins(amt * n);
    effects.pop();
    effects.toast(`${user}: +${(amt * n).toLocaleString()} coins`);
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!police') {
      if (!ws.canAct(user)) return;
      vault.acceleratePolice(10);
      effects.boom();
      effects.toast(`${user}: cops faster!`);
    }
  },
  onLike() { vault.addTime(2); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  vault.update(dt);
  vault.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if (vault.state === 'won' && !handled) {
    handled = true; wins++; localStorage.setItem('vaultheist_wins', String(wins)); updateUI();
    effects.confetti(); effects.fanfare(); effects.toast('HEIST SUCCESS!');
    setTimeout(() => { handled = false; vault.reset(); }, 4000);
  }
  if (vault.state === 'lost' && !handled) {
    handled = true;
    effects.boom(); effects.toast('CAUGHT!');
    setTimeout(() => { handled = false; vault.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
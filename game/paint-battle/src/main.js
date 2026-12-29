import { config } from './config.js';
import { Arena } from './arena.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const arena = new Arena(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('paintbattle_wins') || '0', 10);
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
    if (tier === 'small') { arena.addRed(1); effects.toast(`${user}: merah +1`); }
    else if (tier === 'mid') { arena.addRed(3); effects.toast(`${user}: merah +3`); }
    else if (tier === 'big') { arena.addRed(5); effects.toast(`${user}: merah +5`); }
    else { arena.blue = Math.max(0, arena.blue - config.trollRemove); effects.toast(`${user}: troll -3 biru`); }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!left') { if (!ws.canAct(user)) return; arena.addRed(1); effects.toast(`${user}: kiri`); }
    else if (t === '!right') { if (!ws.canAct(user)) return; arena.addBlue(1); effects.toast(`${user}: kanan`); }
  },
  onLike({ user }) { arena.red = Math.min(arena.config.winTarget, arena.red + 1); arena.blue = Math.min(arena.config.winTarget, arena.blue + 1); effects.toast(`${user}: +1 acak`); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  arena.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if ((arena.red >= arena.config.winTarget || arena.blue >= arena.config.winTarget) && !handled) {
    handled = true; wins++; localStorage.setItem('paintbattle_wins', String(wins)); effects.confetti(); effects.fanfare(); effects.toast(arena.red >= arena.config.winTarget ? 'MERAH MENANG!' : 'BIRU MENANG!');
    updateUI();
    setTimeout(() => { handled = false; arena.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
import { config } from './config.js';
import { Arena } from './arena.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const arena = new Arena(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('buildbattle_wins') || '0', 10);
let handled = false;
let statusText = 'disconnected';

const statusEl = document.getElementById('status');
const winsEl = document.getElementById('wins');
const muteBtn = document.getElementById('mute');

function updateUI() {
  if (statusEl) statusEl.textContent = statusText;
  if (winsEl) winsEl.textContent = `Wins: ${wins} / 5min`;
}

const ws = new WsClient(config, {
  onStatus(s) { statusText = s; updateUI(); },
  onGift({ name, count, user }) {
    if (!ws.canAct(user)) return;
    const tier = config.giftMap[name] || 'small';
    if (tier === 'small') { arena.addBlock('red', 'small'); effects.toast(`${user}: red block`); }
    else if (tier === 'mid') { arena.addBlock('blue', 'mid'); effects.toast(`${user}: blue block`); }
    else if (tier === 'big') { arena.addBlock('red', 'big'); effects.toast(`${user}: big red block`); }
    else { /* troll: destroy */ const team = Math.random() < 0.5 ? 'red' : 'blue'; const idx = Math.floor(Math.random() * (team === 'red' ? arena.redTeam.length : arena.blueTeam.length)); if (team === 'red') arena.redTeam.splice(idx, 1); else arena.blueTeam.splice(idx, 1); effects.toast(`${user}: troll destroy!`); }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!red block') { if (!ws.canAct(user)) return; arena.addBlock('red', 'small'); }
    else if (t === '!blue block') { if (!ws.canAct(user)) return; arena.addBlock('blue', 'mid'); }
  },
  onLike({ user }) { arena.addBlock('red', 'small'); arena.addBlock('blue', 'small'); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  arena.update(dt);
  arena.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  if (arena.state === 'finished' && !handled) {
    handled = true; wins++; localStorage.setItem('buildbattle_wins', String(wins)); effects.confetti(); effects.fanfare(); effects.toast(`WIN: ${arena.redTeam.length > arena.blueTeam.length ? 'RED' : 'BLUE'}!`);
    updateUI();
    setTimeout(() => { handled = false; arena.reset(); }, 4000);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
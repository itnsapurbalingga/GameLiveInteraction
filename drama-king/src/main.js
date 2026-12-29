import { config } from './config.js';
import { Arena } from './arena.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const arena = new Arena(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('dramaking_wins') || '0', 10);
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
  onGift({ name, count, user }) {
    if (!ws.canAct(user)) return;
    const tier = config.giftMap[name] || 'small';
    if (tier === 'small') { arena.vote('attack'); effects.toast(`${user}: vote attack`); }
    else if (tier === 'mid') { arena.vote('hug'); effects.toast(`${user}: vote hug`); }
    else if (tier === 'big') { arena.vote('run'); effects.toast(`${user}: vote run`); }
    else { arena.vote('other'); effects.toast(`${user}: troll vote!`); }
    effects.pop();
  },
  onChat({ text, user }) {
    const t = text.trim().toLowerCase();
    if (t === '!attack') { if (!ws.canAct(user)) return; arena.vote('attack'); }
    else if (t === '!hug') { if (!ws.canAct(user)) return; arena.vote('hug'); }
    else if (t === '!run') { if (!ws.canAct(user)) return; arena.vote('run'); }
  },
  onLike({ user }) { arena.vote('attack'); effects.toast(`${user}: +1 vote`); },
});

ws.start();

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  arena.update(dt);
  arena.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  // no fixed win, just keep going
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });
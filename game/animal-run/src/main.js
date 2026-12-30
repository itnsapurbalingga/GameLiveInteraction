import { config } from './config.js';
import { Race } from './race.js';
import { Effects } from './effects.js';
import { WsClient } from './ws.js';

const canvas = document.getElementById('game');
canvas.width = 1080; canvas.height = 1920;
const ctx = canvas.getContext('2d');
const race = new Race(config, canvas);
const effects = new Effects(canvas);

let wins = parseInt(localStorage.getItem('animalrun_wins') || '0', 10);
let winTarget = config.winTarget;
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
    if (tier === 'small') {
      // sprint a random animal
      const a = race.animals[Math.floor(Math.random() * race.animals.length)];
      race.sprint(a.code, 2 * n);
      effects.pop();
      effects.toast(`${user}: sprint ${a.flag}`);
    } else if (tier === 'mid') {
      const a = race.animals[Math.floor(Math.random() * race.animals.length)];
      race.sprint(a.code, 5 * n);
      effects.toast(`${user}: boost ${a.flag}`);
    } else {
      // big: turbo random + item
      const a = race.animals[Math.floor(Math.random() * race.animals.length)];
      const item = Math.random() < 0.5 ? 'turbo' : 'slow';
      race.applyItem(a.code, item);
      effects.toast(`${user}: ${item} ${a.flag}`);
    }
  },
  onChat({ text, user }) {
    const t = text.trim();
    if (t.toLowerCase() === '!join') {
      race.joinTribune(user);
      if (!ws.canAct(user)) return;
    }
    const m = t.match(/^!cheer\s+(\w+)/i);
    if (m) {
      if (!ws.canAct(user)) return;
      race.cheer(m[1].toUpperCase());
      effects.pop();
    }
  },
  onLike({ _user }) {
    const a = race.animals[Math.floor(Math.random() * race.animals.length)];
    race.sprint(a.code, 0.5);
  },
});

ws.start();
race.start();

function checkWin() {
  if (race.state !== 'finished' || !race.winner) return;
  if (race._handled) return;
  race._handled = true;
  wins++;
  localStorage.setItem('animalrun_wins', String(wins));
  updateUI();
  effects.confetti();
  effects.fanfare();
  effects.toast(`WIN: ${race.winner.flag} ${race.winner.name}`);
  setTimeout(() => { race._handled = false; race.start(); }, 5000);
}

if (muteBtn) muteBtn.addEventListener('click', () => { effects.setMute(!effects.muted); muteBtn.textContent = effects.muted ? 'Unmute' : 'Mute'; });

let last = performance.now();
function loop(now) {
  const dt = now - last; last = now;
  race.update(dt);
  race.render(ctx);
  effects.updateParticles();
  effects.renderParticles(ctx);
  checkWin();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
updateUI();
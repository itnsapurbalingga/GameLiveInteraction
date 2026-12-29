export class Effects {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.muted = false;
    this.audioCtx = null;
    this.particles = [];
    this.toastEl = document.getElementById('toast');
    this.toastTimer = null;
  }
  _audio() {
    if (!this.audioCtx) {
      try { this.audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    return this.audioCtx;
  }
  _tone(freq, dur, type = 'sine') {
    if (this.muted) return;
    const ac = this._audio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.15, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }
  pop() { this._tone(660, 0.08); }
  boom() { this._tone(120, 0.25, 'sawtooth'); }
  fanfare() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this._tone(f, 0.15), i * 120));
  }
  toast(text) {
    if (!this.toastEl) return;
    this.toastEl.textContent = text;
    this.toastEl.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastEl.classList.remove('show'), 2000);
  }
  confetti() {
    const w = this.canvas.width, h = this.canvas.height;
    for (let i = 0; i < 120; i++) {
      this.particles.push({
        x: Math.random() * w,
        y: -20,
        vx: (Math.random() - 0.5) * 6,
        vy: Math.random() * 4 + 2,
        color: `hsl(${Math.random() * 360},90%,60%)`,
        life: 120,
      });
    }
  }
  updateParticles() {
    this.particles = this.particles.filter(p => p.life > 0);
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15;
      p.life--;
    }
  }
  renderParticles(ctx) {
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 6, 6);
    }
  }
  setMute(v) { this.muted = v; }
}
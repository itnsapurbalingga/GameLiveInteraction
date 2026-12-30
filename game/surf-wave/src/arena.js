export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.balance = 100; // 0-100
    this.wavePhase = 0; // 0 to 2*Math.PI
    this.waveTimer = 0;
    this.state = 'playing'; // playing | won | lost
  }
  reset() { this.balance = 100; this.wavePhase = 0; this.waveTimer = 0; this.state = 'playing'; }
  addBalance(n) { this.balance = Math.max(0, Math.min(100, this.balance + n)); }
  update(dt) {
    if (this.state !== 'playing') return;
    this.waveTimer -= dt;
    if (this.waveTimer <= 0) {
      // wave changes direction
      this.wavePhase += Math.PI;
      if (Math.random() < 0.3) this.wavePhase += Math.PI / 2;
      this.waveTimer = this.config.waveInterval;
    }
    // simulate wave affecting balance
    const waveEffect = Math.sin(this.wavePhase) * 10;
    this.balance = Math.max(0, Math.min(100, this.balance + waveEffect));
    if (this.balance <= 0) this.state = 'lost';
    if (this.balance >= 100 && this.wavesSurfed >= 5) this.state = 'won';
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SURF WAVE', w / 2, 80);
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(`Balance: ${this.balance}%`, w / 2, 120);
    // surfer
    ctx.fillStyle = '#e74c3c';
    const surferX = w / 2;
    const surferY = h / 2 + Math.sin(this.wavePhase) * 80;
    ctx.fillRect(surferX - 30, surferY - 20, 60, 40);
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('!wave → ombak naik', w / 2, h - 80);
    // win/lose
    if (this.balance <= 0) { ctx.fillStyle = '#e74c3c'; ctx.fillText('FELL OFF!', w / 2, h - 40); }
    if (this.state === 'won') { ctx.fillStyle = '#2ecc71'; ctx.fillText('SURFED 5 WAVES!', w / 2, h - 40); }
  }
}
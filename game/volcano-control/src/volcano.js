export class Volcano {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.magma = 0; this.state = 'playing';
  }
  reset() { this.magma = 0; this.state = 'playing'; }
  cool(amount) { this.magma = Math.max(0, this.magma - amount); }
  heat(amount) { this.magma = Math.min(100, this.magma + amount); }
  update(dt) {
    if (this.state !== 'playing') return;
    this.magma = Math.min(100, this.magma + dt / 1000);
    if (this.magma >= 100) { this.state = 'lost'; }
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('VOLCANO CONTROL', w / 2, 80);
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(w / 2 - 200, h / 2 + 50, 400 * (this.magma / 100), 30);
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(`Magma: ${this.magma.toFixed(1)}%`, w / 2, h / 2 - 40);
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(w / 2 - 180, h / 2 + 60, 360 * (1 - this.magma / 100), 20);
    ctx.fillStyle = '#fff'; ctx.fillText(`Target: < 100% / 15 min`, w / 2, h / 2 + 80);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#fff'; ctx.fillText('Gift: cool 5% | Ice: cool 15% | Helico: cool 30%', w / 2, h - 80);
  }
}
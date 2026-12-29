export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.strikes = 0; this.broken = 0;
    this.state = 'playing'; // playing | won | lost
    this.cellW = 50; this.cellH = 50;
    this.cols = Math.floor(canvas.width / this.cellW);
    this.rows = Math.floor((canvas.height - 160) / this.cellH);
    this.groundY = canvas.height - 80;
    this.totalCells = this.cols * this.rows;
  }
  reset() { this.strikes = 0; this.broken = 0; this.state = 'playing'; }
  addStrike(n) { this.strikes = Math.max(0, this.strikes - n); effects.toast(`-${n} strike`); }
  addBroken(n) { this.broken = Math.min(this.totalCells, this.broken + n); }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ICE BREAK', w / 2, 80);
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(`Strikes: ${this.strikes}  Broken: ${this.broken} / ${this.config.winTarget}`, w / 2, 120);
    // ice blocks
    ctx.fillStyle = '#aaf';
    for (let i = 0; i < this.totalCells; i++) {
      if (this.broken <= i) {
        const cx = 40 + (i % this.cols) * this.cellW;
        const cy = 140 + (Math.floor(i / this.cols) % this.rows) * this.cellH;
        ctx.fillRect(cx, cy, this.cellW - 4, this.cellH - 4);
      }
    }
    // win/lose
    if (this.broken >= this.config.winTarget) {
      ctx.fillStyle = '#2ecc71'; ctx.fillText('HARTA KARUN!', w / 2, h - 80);
    }
    if (this.strikes <= 0) {
      ctx.fillStyle = '#e74c3c'; ctx.fillText('BOOM! GAME OVER', w / 2, h - 80);
    }
    ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif';
    ctx.fillText('Gift: strike | !hit +1 | Like: +1 strike', w / 2, h - 40);
  }
}
export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.red = 0; this.blue = 0;
    this.state = 'playing'; // playing | won
    this.cellSize = 30; // packed boxes
    this.offsetX = 20; // left margin
    this.offsetY = 20;
    this.rows = Math.floor((canvas.height - 40) / this.cellSize);
    this.cols = Math.floor((canvas.width / 2 - 40) / this.cellSize);
    this.groundY = canvas.height - 40;
  }
  reset() { this.red = 0; this.blue = 0; this.state = 'playing'; }
  addRed(n) { this.red = Math.min(this.config.winTarget, this.red + n); }
  addBlue(n) { this.blue = Math.min(this.config.winTarget, this.blue + n); }
  removeBlue(n) { this.blue = Math.max(0, this.blue - n); }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PAINT BATTLE', w / 2, 80);
    // red team (left)
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(20, 140, this.cols * this.cellSize, this.rows * this.cellSize);
    for (let i = 0; i < this.red; i++) {
      const cx = 20 + (i % this.cols) * this.cellSize + this.cellSize / 2;
      const cy = 140 + (Math.floor(i / this.cols) % this.rows) * this.cellSize + this.cellSize / 2;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // blue team (right)
    ctx.fillStyle = '#3498db';
    ctx.fillRect(w / 2 + 20, 140, this.cols * this.cellSize, this.rows * this.cellSize);
    for (let i = 0; i < this.blue; i++) {
      const cx = w / 2 + 20 + (i % this.cols) * this.cellSize + this.cellSize / 2;
      const cy = 140 + (Math.floor(i / this.cols) % this.rows) * this.cellSize + this.cellSize / 2;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // UI
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(`MERAH: ${this.red} / ${this.config.winTarget}`, 100, 120);
    ctx.fillText(`BIRU: ${this.blue} / ${this.config.winTarget}`, w - 100, 120);
    // win
    if (this.red >= this.config.winTarget) {
      ctx.fillStyle = '#e74c3c'; ctx.fillText('MERAH MENANG!', w / 2, h - 80);
    }
    if (this.blue >= this.config.winTarget) {
      ctx.fillStyle = '#3498db'; ctx.fillText('BIRU MENANG!', w / 2, h - 80);
    }
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('!left / !right | Gift: warna tim | !troll: kurangi lawan', w / 2, h - 40);
  }
}
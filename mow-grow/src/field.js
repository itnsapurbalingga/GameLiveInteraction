export class Field {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.cols = config.cols; this.rows = config.rows;
    this.grass = [];
    for (let i = 0; i < this.cols * this.rows; i++) this.grass.push(100);
    this.cellW = canvas.width / this.cols;
    this.cellH = (canvas.height - 200) / this.rows;
    this.offsetY = 160;
    this.state = 'playing';
  }
  reset() { for (let i = 0; i < this.grass.length; i++) this.grass[i] = 100; this.state = 'playing'; }
  mow(count, radius) {
    // pick random tiles, cut to 0, and neighbors
    for (let k = 0; k < count; k++) {
      const idx = Math.floor(Math.random() * this.grass.length);
      const cx = idx % this.cols, cy = Math.floor(idx / this.cols);
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) continue;
          this.grass[y * this.cols + x] = 0;
        }
      }
    }
  }
  grow(count) {
    for (let k = 0; k < count; k++) {
      const idx = Math.floor(Math.random() * this.grass.length);
      this.grass[idx] = Math.min(100, this.grass[idx] + 60);
    }
  }
  percentMowed() {
    const mowed = this.grass.filter(g => g === 0).length;
    return Math.round((mowed / this.grass.length) * 100);
  }
  isFull() { return this.grass.every(g => g === 0); }
  update() {
    // slow regrowth
    for (let i = 0; i < this.grass.length; i++) {
      if (this.grass[i] < 100) this.grass[i] = Math.min(100, this.grass[i] + 0.02);
    }
  }
  render(ctx) {
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MOW & GROW', this.canvas.width / 2, 80);
    ctx.font = '24px sans-serif';
    ctx.fillText(`Mowed: ${this.percentMowed()}%`, this.canvas.width / 2, 120);
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const g = this.grass[y * this.cols + x];
        const green = Math.round(40 + (g / 100) * 160);
        ctx.fillStyle = `rgb(20, ${green}, 30)`;
        ctx.fillRect(x * this.cellW, this.offsetY + y * this.cellH, this.cellW - 1, this.cellH - 1);
      }
    }
  }
}
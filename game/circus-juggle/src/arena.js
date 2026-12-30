export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.balls = 0; this.dropped = 0;
    this.state = 'playing'; // playing | won | lost
    this.timer = 0;
    this.cellSize = 30;
    this.cols = Math.floor(canvas.width / this.cellSize);
    this.rows = Math.floor((canvas.height - 160) / this.cellSize);
    this.groundY = canvas.height - 80;
  }
  reset() { this.balls = 0; this.dropped = 0; this.timer = 0; this.state = 'playing'; }
  addBalls(n) { this.balls = Math.max(0, this.balls + n); }
  addDropped(n) { this.dropped = Math.min(this.config.winTarget, this.dropped + n); }
  update(dt) {
    if (this.state !== 'playing') return;
    this.timer += dt;
    // randomly drop balls based on current count and gift spam
    if (this.balls > 0 && Math.random() < 0.01 * (this.balls / 20)) {
      this.dropped++;
      if (this.dropped >= this.config.winTarget) this.state = 'lost';
    }
    // win condition: 20 balls juggled without drop for 30s
    if (this.balls >= this.config.winTarget && this.timer >= 30000) this.state = 'won';
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('CIRCUS JUGGLE', w / 2, 80);
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(`Balls: ${this.balls}  Dropped: ${this.dropped}`, w / 2, 120);
    // draw balls
    ctx.fillStyle = '#f1c40f';
    for (let i = 0; i < this.balls; i++) {
      const x = 100 + (i * 37) % (w - 200);
      const y = 200 + Math.floor(i / ((w - 200) / 37)) * 50;
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    // win/lose
    if (this.dropped >= this.config.winTarget) { ctx.fillStyle = '#e74c3c'; ctx.fillText('DROPPED!', w / 2, h - 80); }
    if (this.state === 'won') { ctx.fillStyle = '#2ecc71'; ctx.fillText('WIN: 20 balls 30s!', w / 2, h - 80); }
    ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif';
    ctx.fillText('Gift: +balls | !troll: +10 drop | Like: +1 ball', w / 2, h - 40);
  }
}
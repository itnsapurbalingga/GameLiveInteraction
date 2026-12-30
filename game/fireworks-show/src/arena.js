export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.fireworks = []; // {x, y, type, timer}
    this.totalLaunched = 0;
    this.state = 'playing'; // playing | won
  }
  reset() { this.fireworks = []; this.totalLaunched = 0; this.state = 'playing'; }
  launchFirework(type) {
    const x = Math.random() * this.canvas.width;
    const y = this.canvas.height + 100;
    this.fireworks.push({ x, y, type, timer: 2000 });
    this.totalLaunched++;
  }
  update(dt) {
    if (this.state !== 'playing') return;
    // launch from gifts
    // update existing
    for (const f of this.fireworks) {
      f.y -= dt / 50;
      f.timer -= dt;
      if (f.timer <= 0) { this.fireworks = this.fireworks.filter(f2 => f2 !== f); }
    }
    // remove off-screen
    this.fireworks = this.fireworks.filter(f => f.y > -100 && f.timer > 0);
    // win condition
    if (this.totalLaunched >= 1000) this.state = 'won';
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('FIREWORKS SHOW', w / 2, 80);
    // draw fireworks
    for (const f of this.fireworks) {
      const colors = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6'];
      ctx.fillStyle = colors[f.type % 5] || '#fff';
      ctx.beginPath();
      ctx.arc(f.x, f.y, 10 + (f.timer / 2000) * 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(f.x, f.y, 2, 0, Math.PI * 2);
      ctx.fill(); // center
    }
    // info
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(`Total: ${this.totalLaunched}`, w / 2, 120);
    // win
    if (this.state === 'won') { ctx.fillStyle = '#ffd700'; ctx.fillText('1000 FIREWORKS!', w / 2, h - 80); }
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('Gift: fire | !fire | Like: +1', w / 2, h - 80);
  }
}
export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.score = 0; this.fishCaught = 0;
    this.state = 'playing'; // playing | won | lost
    this.fish = [];
    this.bubbles = [];
    this.minnowSpeed = 2;
  }
  reset() { this.score = 0; this.fishCaught = 0; this.fish = []; this.bubbles = []; this.state = 'playing'; }
  addPoints(n) { this.score = Math.min(this.config.winTarget, this.score + n); this.fishCaught++; }
  addBigFish() { this.score = Math.min(this.config.winTarget, this.score + 20000); this.fishCaught++; }
  update(_dt) {
    if (this.state !== 'playing') return;
    // spawn fish
    if (Math.random() < 0.02) {
      this.fish.push({ x: this.canvas.width + 20, y: 150 + Math.random() * (this.canvas.height - 300), vx: -3 - Math.random(), size: 10 + Math.random() * 20 });
    }
    // move fish
    for (const f of this.fish) { f.x += f.vx; }
    // remove off-screen
    this.fish = this.fish.filter(f => f.x > -60);
    // catch fish: if click/touch near fish
    // for now, gifts add points
    // bubbles
    if (Math.random() < 0.01) this.bubbles.push({ x: Math.random() * this.canvas.width, y: this.canvas.height - 50, vx: (Math.random() - 0.5) * 2, life: 100 });
    this.bubbles = this.bubbles.filter(b => b.life > 0 && b.x > -20 && b.x < this.canvas.width);
    this.bubbles.forEach(b => { b.x += b.vx; b.life--; });
    // win condition
    if (this.score >= this.config.winTarget) this.state = 'won';
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0a3d62'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MAGNET FISH', w / 2, 80);
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(`Points: ${this.score.toLocaleString()} / ${this.config.winTarget.toLocaleString()}  Fish: ${this.fishCaught}`, w / 2, 120);
    // draw fish
    for (const f of this.fish) {
      ctx.fillStyle = '#7f8c8d';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(f.x - f.size / 4, f.y - f.size / 4, 4, 0, Math.PI * 2);
      ctx.fill(); // eye
    }
    // bubbles
    ctx.fillStyle = '#aaf';
    for (const b of this.bubbles) { ctx.fillRect(b.x - 3, b.y - 3, 6, 6); }
    // win/lose
    if (this.state === 'won') { ctx.fillStyle = '#2ecc71'; ctx.fillText('100,000 POINTS!', w / 2, h - 80); }
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('Gift: cast | !cast | Like: +1 fish', w / 2, h - 40);
  }
}
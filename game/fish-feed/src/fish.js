export class Aquarium {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.fish = [];
    this.state = 'playing';
  }
  reset() { this.fish = []; this.state = 'playing'; }
  addFish(n, big) {
    n = Math.min(100, Math.max(1, Math.floor(Number(n)) || 1));
    for (let i = 0; i < n; i++) this.fish.push({ x: Math.random() * this.canvas.width, y: 200 + Math.random() * (this.canvas.height - 400), big: !!big, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2 });
  }
  update(_dt) {
    for (const f of this.fish) { f.x += f.vx; f.y += f.vy; if (f.x < 0 || f.x > this.canvas.width) f.vx *= -1; if (f.y < 200 || f.y > this.canvas.height - 200) f.vy *= -1; }
    // big eats small
    const bigs = this.fish.filter(f => f.big);
    const smalls = this.fish.filter(f => !f.big);
    for (const b of bigs) {
      for (const s of smalls) {
        if (Math.hypot(b.x - s.x, b.y - s.y) < 40) {
          const idx = this.fish.indexOf(s);
          if (idx >= 0) this.fish.splice(idx, 1);
        }
      }
    }
    if (this.fish.length >= 50 && this.fish.filter(f => f.big).length === 0) this.state = 'won';
    if (this.fish.length >= 50 && this.fish.some(f => f.big)) this.state = 'lost';
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0a3d62'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('FISH FEED', w / 2, 80);
    ctx.font = '24px sans-serif';
    ctx.fillText(`Fish: ${this.fish.length} / 50`, w / 2, 120);
    for (const f of this.fish) { ctx.font = f.big ? '40px sans-serif' : '24px sans-serif'; ctx.fillText(f.big ? '🦈' : '🐟', f.x, f.y); }
    if (this.state === 'won') { ctx.fillStyle = '#2ecc71'; ctx.font = 'bold 48px sans-serif'; ctx.fillText('AQUARIUM FULL!', w / 2, h - 120); }
    if (this.state === 'lost') { ctx.fillStyle = '#e74c3c'; ctx.font = 'bold 48px sans-serif'; ctx.fillText('EATEN!', w / 2, h - 120); }
    ctx.font = '18px sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText('Gift: add fish | !feed | !name', w / 2, h - 60);
  }
}
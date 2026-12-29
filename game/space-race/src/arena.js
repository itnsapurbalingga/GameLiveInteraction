export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.rockets = { red: { x: 20, y: canvas.height / 2, fuel: 0, maxFuel: 100 }, blue: { x: 20, y: canvas.height / 2 + 100, fuel: 0, maxFuel: 100 } };
    this.state = 'playing'; // playing | won
    this.winner = null;
    this.fontSize = 24;
  }
  reset() { for (const k of Object.keys(this.rockets)) { this.rockets[k].x = 20; this.rockets[k].fuel = 0; } this.state = 'playing'; this.winner = null; }
  addFuel(team, n) { const r = this.rockets[team]; if (r) r.fuel = Math.min(r.maxFuel + n, r.maxFuel + 50); }
  update(dt) {
    if (this.state !== 'playing') return;
    for (const k of Object.keys(this.rockets)) {
      const r = this.rockets[k];
      r.fuel = Math.max(0, r.fuel - dt / 10);
      r.x += r.fuel / 10;
      if (r.x > this.canvas.width - 120) { r.x = this.canvas.width - 120; this.state = 'won'; this.winner = k; }
    }
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SPACE RACE', w / 2, 80);
    // red rocket
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(20, this.rockets.red.y - 12, 30, 24);
    ctx.fillStyle = '#fff'; ctx.fillText('RED', 50, this.rockets.red.y);
    // blue rocket
    ctx.fillStyle = '#3498db';
    ctx.fillRect(20, this.rockets.blue.y - 12, 30, 24);
    ctx.fillStyle = '#fff'; ctx.fillText('BLUE', 50, this.rockets.blue.y);
    // fuel
    ctx.fillStyle = '#f1c40f';
    ctx.fillRect(20, this.rockets.red.y + 30, this.rockets.red.fuel, 10);
    ctx.fillRect(20, this.rockets.blue.y + 30, this.rockets.blue.fuel, 10);
    // win
    if (this.state === 'won') {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif';
      ctx.fillText(`${this.winner.toUpperCase()} WINS!`, w / 2, h / 2);
    }
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('!red / !blue → +fuel | Gift: +10 fuel | !troll: -5 lawan', w / 2, h - 60);
  }
}
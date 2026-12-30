export class KartRace {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.karts = [
      { name: 'Red', color: '#e74c3c', x: 0, speed: 0 },
      { name: 'Blue', color: '#3498db', x: 0, speed: 0 },
    ];
    this.state = 'racing';
    this.laps = 0;
  }
  reset() { for (const k of this.karts) { k.x = 0; k.speed = 0; } this.state = 'racing'; }
  boost(team, amt) { const k = this.karts.find(x => x.name === team); if (k) k.speed = Math.min(k.speed + amt, 8); }
  item(team, type) { const k = this.karts.find(x => x.name === team); if (!k) return; if (type === 'banana') { const e = this.karts.find(x => x.name !== team); if (e) e.speed = Math.max(0, e.speed - 3); } }
  update(_dt) {
    if (this.state !== 'racing') return;
    for (const k of this.karts) { k.speed *= 0.99; if (k.speed < 0.5) k.speed = 0.5; k.x += k.speed; if (k.x >= this.canvas.width - 120) { k.x = this.canvas.width - 120; this.state = 'won'; this.winner = k.name; } }
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('KART CHAOS', w / 2, 80);
    const trackY = h / 2;
    ctx.fillStyle = '#2c3e50'; ctx.fillRect(40, trackY - 60, w - 80, 120);
    for (const k of this.karts) {
      ctx.fillStyle = k.color; ctx.fillRect(40 + k.x, trackY - 40 + (k.name === 'Red' ? -30 : 10), 40, 30);
      ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(k.name, 40 + k.x, trackY - 46 + (k.name === 'Red' ? -30 : 10));
    }
    ctx.fillStyle = '#2ecc71'; ctx.fillRect(w - 100, trackY - 60, 12, 120);
    if (this.state === 'won') { ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${this.winner} WINS!`, w / 2, h - 120); }
    ctx.font = '18px sans-serif'; ctx.fillText('!join to race | Gift: turbo/banana', w / 2, h - 60);
  }
}
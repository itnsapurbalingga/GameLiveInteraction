export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.swimmers = [
      { name: '1', x: 0, speed: 0, color: '#e74c3c' },
      { name: '2', x: 0, speed: 0, color: '#3498db' },
      { name: '3', x: 0, speed: 0, color: '#f1c40f' },
      { name: '4', x: 0, speed: 0, color: '#9b59b6' },
    ];
    this.state = 'running'; // running | won | lost
    this.finishLine = canvas.width - 100;
  }
  reset() { for (const s of this.swimmers) { s.x = 0; s.speed = 0; } this.state = 'running'; }
  addKetukan(teamIdx, n) { const s = this.swimmers[teamIdx]; if (s) { s.speed = Math.min(s.speed + n * 2, 8); } }
  update(_dt) {
    if (this.state !== 'running') return;
    for (const s of this.swimmers) {
      s.speed *= 0.98;
      if (s.speed < 0.5) s.speed = 0;
      s.x += s.speed;
      if (s.x >= this.finishLine) { s.x = this.finishLine; this.state = 'won'; this.winner = s.name; }
    }
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SWIM DASH', w / 2, 80);
    const laneH = (h - 200) / 5;
    for (let i = 0; i < this.swimmers.length; i++) {
      const s = this.swimmers[i];
      ctx.fillStyle = s.color;
      ctx.fillRect(40, 100 + i * laneH - 12, s.x + 20, 24);
      ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
      ctx.fillText(s.name, 50, 110 + i * laneH);
    }
    // finish line
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(this.finishLine, 100, 8, (h - 200));
    // winners
    if (this.state === 'won') {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 36px sans-serif';
      ctx.fillText(`${this.winner} WINS!`, w / 2, h / 2);
    }
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('!1 !2 !3 !4 → ketukan | Gift: +speed | !troll: +10 lawan', w / 2, h - 60);
  }
}
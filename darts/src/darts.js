export class Darts {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.cols = 10; this.rows = 10;
    this.target = { x: canvas.width / 2, y: canvas.height / 2 };
    this.score = 0; this.shots = 0;
    this.state = 'playing';
    this.player = null;
    this.coins = 0;
  }
  reset() { this.score = 0; this.shots = 0; this.state = 'playing'; this.player = null; }
  shoot(x, y) {
    if (this.state !== 'playing') return;
    const dx = x - this.target.x, dy = y - this.target.y;
    const d = Math.hypot(dx, dy);
    if (d > 200) return;
    const points = Math.round(50 * (1 - d / 200));
    this.score += points; this.shots++;
    if (this.score >= 500 || this.shots >= 10) {
      if (this.score >= 500) { this.state = 'won'; }
      else { this.state = 'lost'; }
    }
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#1a1a2e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('DARTS', w / 2, 80);
    ctx.font = '24px sans-serif';
    ctx.fillText(`Score: ${this.score} / 500  Shots: ${this.shots}/10`, w / 2, 120);
    // board center
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(this.target.x, this.target.y, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f39c12'; ctx.fillText(this.score >= 500 ? 'BULLSEYE!' : this.state === 'lost' ? 'MISSED' : '', this.target.x, this.target.y + 40);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#fff'; ctx.fillText('Use mouse / touch to aim', w / 2, h - 80);
    ctx.fillText('Gift: aim / power | !left / !right | !power', w / 2, h - 60);
  }
}
export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.score = 0; this.spins = 0;
    this.state = 'playing'; // playing | won | lost
    this.segments = 8; // wheel segments
    this.spinAngle = 0;
    this.wheelSpeed = 0;
  }
  reset() { this.score = 0; this.spins = 0; this.state = 'playing'; this.spinAngle = 0; this.wheelSpeed = 0; }
  addPoints(n) { this.score = Math.min(this.config.winTarget, this.score + n); }
  spinWheel() { this.wheelSpeed = -Math.random() * 10 - 5; this.spins++; }
  update(dt) {
    if (this.state !== 'playing') return;
    if (this.wheelSpeed) {
      this.spinAngle += this.wheelSpeed * dt / 1000;
      this.wheelSpeed *= 0.99;
      if (Math.abs(this.wheelSpeed) < 0.1) {
        this.wheelSpeed = 0;
        // determine segment
        const segment = Math.floor((this.spinAngle % (2 * Math.PI)) / (2 * Math.PI / this.segments));
        const points = [10, 20, 30, 50, 100, -50, -10, 0][segment];
        this.score += points;
        if (Math.abs(points) > 30) effects.boom();
        this.spinAngle = 0;
      }
    }
    if (this.score >= this.config.winTarget) this.state = 'won';
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('LUCKY SPIN', w / 2, 80);
    // wheel
    ctx.save(); ctx.translate(w / 2, h / 2);
    ctx.rotate(this.spinAngle);
    const colors = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6', '#e91e63', '#ff5722', '#7f8c8d'];
    for (let i = 0; i < this.segments; i++) {
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 120, (i * 2 * Math.PI / this.segments), ((i + 1) * 2 * Math.PI / this.segments));
      ctx.lineTo(0, 0);
      ctx.fill();
    }
    ctx.restore();
    // score
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(`Score: ${this.score} / ${this.config.winTarget}`, w / 2, 140);
    // spin button area
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('Gift: spin | !spin | Like: +1 spin', w / 2, h - 80);
    if (this.state === 'won') { ctx.fillStyle = '#2ecc71'; ctx.fillText('WIN!', w / 2, h - 40); }
  }
}
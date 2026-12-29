export class Runner {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.x = 80; this.y = canvas.height / 2;
    this.speed = 2; this.baseSpeed = 2;
    this.timer = config.baseTime;
    this.maxTime = config.baseTime + 20;
    this.state = 'running'; // running | won | lost
    this.hint = false; this.hintTimer = 0;
    this.finishX = canvas.width - 100;
    this.obstacles = [];
    for (let i = 0; i < 6; i++) this.obstacles.push({ x: 300 + i * 180, y: canvas.height / 2 - 30 + (i % 2 ? 60 : -60), r: 24 });
  }
  reset() {
    this.x = 80; this.timer = this.config.baseTime; this.speed = this.baseSpeed; this.state = 'running'; this.hint = false;
  }
  addTime(sec) { this.timer = Math.min(this.timer + sec, this.maxTime); }
  boost() { this.speed = Math.min(this.speed + 1.5, 6); }
  showHint() { this.hint = true; this.hintTimer = 4000; }
  update(dt) {
    if (this.state !== 'running') return;
    this.timer -= dt / 1000;
    if (this.timer <= 0) { this.timer = 0; this.state = 'lost'; return; }
    this.speed *= 0.995;
    if (this.speed < this.baseSpeed) this.speed = this.baseSpeed;
    this.x += this.speed;
    if (this.hint) { this.hintTimer -= dt; if (this.hintTimer <= 0) this.hint = false; }
    if (this.x >= this.finishX) { this.x = this.finishX; this.state = 'won'; }
  }
  render(ctx) {
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('BOMB RUNNER', this.canvas.width / 2, 80);
    ctx.font = '28px sans-serif';
    ctx.fillText(`Time: ${this.timer.toFixed(1)}s`, this.canvas.width / 2, 130);
    if (this.state === 'won') ctx.fillText('FINISH! WIN', this.canvas.width / 2, 170);
    if (this.state === 'lost') ctx.fillText('BOOM! LOST', this.canvas.width / 2, 170);
    // ground
    ctx.fillStyle = '#2c3e50'; ctx.fillRect(0, this.canvas.height / 2 + 60, this.canvas.width, 200);
    // obstacles
    ctx.fillStyle = '#e74c3c';
    for (const o of this.obstacles) { ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill(); }
    // hint route
    if (this.hint) {
      ctx.strokeStyle = 'rgba(46,204,113,0.8)'; ctx.lineWidth = 4; ctx.setLineDash([10, 6]);
      ctx.beginPath(); ctx.moveTo(this.x, this.y);
      // path avoiding obstacles roughly
      ctx.lineTo(this.finishX, this.y); ctx.stroke(); ctx.setLineDash([]);
    }
    // finish
    ctx.fillStyle = '#2ecc71'; ctx.fillRect(this.finishX, this.canvas.height / 2 - 80, 12, 160);
    // character
    ctx.font = '48px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('🏃', this.x - 24, this.y + 16);
    ctx.font = '24px sans-serif'; ctx.fillStyle = '#f39c12';
    ctx.fillText('💣', this.x - 24, this.y - 20);
  }
}
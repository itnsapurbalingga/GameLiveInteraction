export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.redTeam = []; this.blueTeam = [];
    this.timer = config.winTarget * 60 * 1000; // minutes to seconds * ms
    this.state = 'building'; // building | finished
    this.blockSize = 30;
  }
  reset() { this.redTeam = []; this.blueTeam = []; this.timer = this.config.winTarget * 60 * 1000; this.state = 'building'; }
  addBlock(team, type) {
    const w = type === 'small' ? 30 : type === 'mid' ? 50 : 70;
    const h = type === 'big' ? 70 : type === 'mid' ? 50 : 30;
    if (team === 'red') {
      this.redTeam.push({ x: 0, y: this.redTeam.length * (h + 5), w, h, color: '#e74c3c' });
    } else {
      this.blueTeam.push({ x: 0, y: this.blueTeam.length * (h + 5), w, h, color: '#3498db' });
    }
  }
  update(dt) {
    if (this.state !== 'building' && this.state !== 'finished') return;
    this.timer -= dt;
    if (this.timer <= 0) { this.state = 'finished'; }
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('BUILD BATTLE', w / 2, 80);
    // red team build
    ctx.fillStyle = '#e74c3c';
    for (const b of this.redTeam) {
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    // blue team build
    ctx.fillStyle = '#3498db';
    for (const b of this.blueTeam) {
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    // timer
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    const timeLeft = Math.max(0, Math.ceil(this.timer / 1000));
    const minutes = Math.floor(timeLeft / 60);
    const seconds = String(timeLeft % 60).padStart(2, '0');
    ctx.fillText(`Time: ${minutes}:${seconds}  Red: ${this.redTeam.length}  Blue: ${this.blueTeam.length}`, w / 2, 120);
    // win/lose
    if (this.state === 'finished') {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 36px sans-serif';
      if (this.redTeam.length >= this.blueTeam.length) ctx.fillText('RED WINS!', w / 2, h / 2);
      else ctx.fillText('BLUE WINS!', w / 2, h / 2);
    }
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('Gift: +block | !red block / !blue block | !troll: destroy lawan', w / 2, h - 60);
  }
}
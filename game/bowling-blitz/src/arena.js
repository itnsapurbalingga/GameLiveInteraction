export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.score = 0; this.frame = 1; this.rolls = [];
    this.state = 'playing'; // playing | won | lost
    this.pins = [];
  }
  reset() { this.score = 0; this.frame = 1; this.rolls = []; this.pins = []; this.state = 'playing'; }
  addRoll(pins) { this.rolls.push(pins); this.score += pins; }
  update(_dt) {
    if (this.state !== 'playing') return;
    // simple: each gift adds a roll
    // win: perfect game 12 strikes in 1 frame set
    if (this.score >= this.config.winTarget * 10 && this.frame >= 10) this.state = 'won';
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('BOWLING BLITZ', w / 2, 80);
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(`Frame: ${this.frame}  Score: ${this.score}`, w / 2, 120);
    // draw pins (simple)
    const pinX = w / 2;
    const pinY = 300;
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = this.pins[i] === 10 ? '#e74c3c' : '#fff';
      ctx.beginPath();
      ctx.arc(pinX - 60 + i * 20, pinY, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    // rolls
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText(`Rolls: ${this.rolls.length}/21`, w / 2, 160);
    // win
    if (this.state === 'won') { ctx.fillStyle = '#2ecc71'; ctx.fillText('PERFECT GAME! 12 STRIKES', w / 2, h - 80); }
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('Gift: strike | !left/!right: aim | !power: strength', w / 2, h - 40);
  }
}
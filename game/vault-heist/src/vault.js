export class Vault {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.coins = 0; this.policeTimer = config.policeTime;
    this.state = 'playing'; // playing | won | lost
    this.coinsAnim = 0;
  }
  reset() { this.coins = 0; this.policeTimer = this.config.policeTime; this.state = 'playing'; }
  addCoins(n) { this.coins = Math.min(this.config.targetCoins, this.coins + n); }
  acceleratePolice(sec) { this.policeTimer = Math.max(0, this.policeTimer - sec); }
  addTime(sec) { this.policeTimer = Math.min(this.config.policeTime + 30, this.policeTimer + sec); }
  update(dt) {
    if (this.state !== 'playing') return;
    this.policeTimer -= dt / 1000;
    if (this.policeTimer <= 0) { this.policeTimer = 0; this.state = 'lost'; return; }
    if (this.coins >= this.config.targetCoins) this.state = 'won';
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('VAULT HEIST', w / 2, 80);
    ctx.font = '28px sans-serif';
    ctx.fillText(`Coins: ${this.coins.toLocaleString()} / ${this.config.targetCoins.toLocaleString()}`, w / 2, 130);
    ctx.fillText(`Police in: ${this.policeTimer.toFixed(1)}s`, w / 2, 170);
    // vault
    ctx.fillStyle = '#7f8c8d'; ctx.fillRect(w / 2 - 180, h / 2 - 180, 360, 360);
    ctx.fillStyle = '#f1c40f'; ctx.font = '80px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🏦', w / 2, h / 2 + 30);
    if (this.state === 'won') { ctx.fillStyle = '#2ecc71'; ctx.font = 'bold 48px sans-serif'; ctx.fillText('HEIST SUCCESS!', w / 2, h - 120); }
    if (this.state === 'lost') { ctx.fillStyle = '#e74c3c'; ctx.font = 'bold 48px sans-serif'; ctx.fillText('POLICE! CAUGHT', w / 2, h - 120); }
    ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif';
    ctx.fillText('Gift: steal coins | !police: cops faster | Like: +time', w / 2, h - 60);
  }
}
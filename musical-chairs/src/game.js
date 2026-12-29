export class Game {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.players = []; // {name, seated}
    this.chairs = 0;
    this.phase = 'waiting'; // waiting | music | sitting | result
    this.timer = 0;
    this.round = 0;
    this.sitters = new Set();
    this.musicOn = false;
  }
  reset() { this.players = []; this.chairs = 0; this.phase = 'waiting'; this.timer = 0; this.round = 0; this.sitters = new Set(); this.musicOn = false; }
  join(name) {
    if (this.players.find(p => p.name === name)) return;
    this.players.push({ name, seated: false });
  }
  startRound() {
    if (this.players.length < 2) return;
    this.chairs = Math.max(1, this.players.length - 1);
    this.sitters = new Set();
    this.phase = 'music';
    this.musicOn = true;
    this.timer = 3000 + Math.random() * 4000;
  }
  stopMusic() {
    this.musicOn = false;
    this.phase = 'sitting';
    this.timer = 4000; // window to sit
  }
  sit(name) {
    if (this.phase !== 'sitting') return;
    if (!this.players.find(p => p.name === name)) return;
    if (this.sitters.has(name)) return;
    if (this.sitters.size >= this.chairs) return;
    this.sitters.add(name);
  }
  endSitting() {
    // eliminate players not in sitters
    this.players = this.players.filter(p => this.sitters.has(p.name));
    this.phase = 'result';
    this.timer = 2000;
    if (this.players.length <= 1) this.phase = 'won';
  }
  addChair() { this.chairs = Math.min(this.chairs + 1, this.players.length); }
  removeChair() { this.chairs = Math.max(1, this.chairs - 1); }
  update(dt) {
    if (this.phase === 'waiting') {
      if (this.players.length >= 2 && this.timer <= 0) { this.timer = 1000; }
      this.timer -= dt;
      if (this.timer <= 0 && this.players.length >= 2) this.startRound();
      return;
    }
    if (this.phase === 'music') {
      this.timer -= dt;
      if (this.timer <= 0) this.stopMusic();
      return;
    }
    if (this.phase === 'sitting') {
      this.timer -= dt;
      if (this.timer <= 0) this.endSitting();
      return;
    }
    if (this.phase === 'result') {
      this.timer -= dt;
      if (this.timer <= 0) this.startRound();
      return;
    }
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MUSICAL CHAIRS', w / 2, 80);
    ctx.font = '24px sans-serif';
    ctx.fillText(`Players: ${this.players.length}  Chairs: ${this.chairs}`, w / 2, 120);
    ctx.fillText(this.musicOn ? '🎵 Music playing...' : this.phase === 'sitting' ? '🪑 SIT NOW! !sit' : this.phase === 'won' ? 'WINNER!' : '', w / 2, 160);
    // chairs circle
    const cx = w / 2, cy = h / 2, r = 300;
    for (let i = 0; i < this.chairs; i++) {
      const ang = (i / this.chairs) * Math.PI * 2;
      ctx.fillStyle = '#8e44ad';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    // players
    const n = this.players.length || 1;
    for (let i = 0; i < this.players.length; i++) {
      const ang = (i / n) * Math.PI * 2;
      const px = cx + Math.cos(ang) * (r + 70);
      const py = cy + Math.sin(ang) * (r + 70);
      ctx.font = '32px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🧍', px, py);
      ctx.font = '14px sans-serif'; ctx.fillStyle = '#fff';
      ctx.fillText(this.players[i].name.slice(0, 8), px, py + 24);
    }
    ctx.font = '18px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('!join to enter | !sit when music stops', w / 2, h - 60);
  }
}
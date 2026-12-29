export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.hp = { red: config.maxHp, blue: config.maxHp };
    this.members = { red: new Set(), blue: new Set() };
    this.state = 'playing';
    this.winner = null;
  }
  reset() { this.hp = { red: this.config.maxHp, blue: this.config.maxHp }; this.members = { red: new Set(), blue: new Set() }; this.state = 'playing'; this.winner = null; }
  join(user, team) {
    this.members.red.delete(user); this.members.blue.delete(user);
    this.members[team].add(user);
  }
  attack(team, amount) {
    const enemy = team === 'red' ? 'blue' : 'red';
    this.hp[enemy] = Math.max(0, this.hp[enemy] - amount);
    if (this.hp[enemy] <= 0) { this.state = 'finished'; this.winner = team; }
  }
  heal(team, amount) {
    this.hp[team] = Math.min(this.config.maxHp, this.hp[team] + amount);
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('TEAM CLASH', w / 2, 80);
    // HP bars
    const barW = w - 120;
    // red
    ctx.fillStyle = '#c0392b'; ctx.fillRect(60, 140, barW, 60);
    ctx.fillStyle = '#27ae60'; ctx.fillRect(60, 140, barW * (this.hp.red / this.config.maxHp), 60);
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(`RED ${this.hp.red}/${this.config.maxHp} (${this.members.red.size})`, 70, 180);
    // blue
    ctx.fillStyle = '#2980b9'; ctx.fillRect(60, 220, barW, 60);
    ctx.fillStyle = '#27ae60'; ctx.fillRect(60, 220, barW * (this.hp.blue / this.config.maxHp), 60);
    ctx.fillStyle = '#fff'; ctx.fillText(`BLUE ${this.hp.blue}/${this.config.maxHp} (${this.members.blue.size})`, 70, 260);
    // arena
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(60, 320, w - 120, h - 440);
    ctx.font = 'bold 36px sans-serif'; ctx.textAlign = 'center';
    if (this.state === 'finished') ctx.fillText(`${this.winner.toUpperCase()} WINS!`, w / 2, h / 2);
    else ctx.fillText('Battle!', w / 2, h / 2);
    ctx.font = '18px sans-serif';
    ctx.fillText('!red / !blue to join team', w / 2, h - 80);
  }
}
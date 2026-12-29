export class Cabin {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.hp = 100; this.wave = 1; this.zombies = [];
    this.state = 'playing';
    this.spawnTimer = 0;
  }
  reset() { this.hp = 100; this.wave = 1; this.zombies = []; this.state = 'playing'; this.spawnTimer = 0; }
  spawnZombie(name) { this.zombies.push({ x: this.canvas.width + 20, y: 200 + Math.random() * (this.canvas.height - 400), hp: 10, name: name || 'zombie' }); }
  turret() { if (this.zombies.length) { const z = this.zombies[0]; z.hp -= 5; if (z.hp <= 0) this.zombies.shift(); } }
  update(dt) {
    if (this.state !== 'playing') return;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) { this.spawnZombie('zombie'); this.spawnTimer = 2000; }
    for (const z of this.zombies) {
      z.x -= 1.5;
      if (z.x < 80) { this.hp -= 1; z.x = this.canvas.width + 20; }
    }
    this.zombies = this.zombies.filter(z => z.hp > 0);
    if (this.hp <= 0) this.state = 'lost';
    // wave complete
    if (this.wave >= this.config.waves && this.zombies.length === 0 && this.spawnTimer < -5000) this.state = 'won';
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ZOMBIE CABIN', w / 2, 80);
    ctx.font = '24px sans-serif';
    ctx.fillText(`HP: ${this.hp}  Wave: ${this.wave}/${this.config.waves}  Zombies: ${this.zombies.length}`, w / 2, 120);
    // cabin
    ctx.fillStyle = '#8e44ad'; ctx.fillRect(w / 2 - 60, h / 2 - 60, 120, 120);
    ctx.font = '48px sans-serif'; ctx.fillText('🏠', w / 2 - 20, h / 2 + 20);
    // zombies
    ctx.font = '36px sans-serif';
    for (const z of this.zombies) ctx.fillText('🧟', z.x, z.y);
    if (this.state === 'won') { ctx.fillStyle = '#2ecc71'; ctx.font = 'bold 48px sans-serif'; ctx.fillText('SURVIVED!', w / 2, h - 120); }
    if (this.state === 'lost') { ctx.fillStyle = '#e74c3c'; ctx.font = 'bold 48px sans-serif'; ctx.fillText('OVERRUN!', w / 2, h - 120); }
  }
}
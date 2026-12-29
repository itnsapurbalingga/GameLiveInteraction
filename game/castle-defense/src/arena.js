export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.hp = config.initialHP;
    this.wave = 0; this.waveTimer = 0;
    this.enemies = []; // {x, y, hp, speed, type}
    this.state = 'playing'; // playing | won | lost
    this.nextWave = config.waveInterval;
    this.archers = 0; this.catapults = 0; this.dragons = 0;
    this.cellW = canvas.width / 12; this.cellH = canvas.height / 10;
    this.groundY = canvas.height - 60;
  }
  reset() { this.hp = this.config.initialHP; this.wave = 0; this.waveTimer = 0; this.enemies = []; this.archers = this.catapults = this.dragons = 0; this.state = 'playing'; }
  addArcher() { this.archers++; }
  addCatapult() { this.catapults++; }
  addDragon() { this.dragons++; }
  spawnWave() {
    this.wave++;
    if (this.wave > 10) { this.state = 'won'; return; }
    // spawn N enemies based on wave
    const n = Math.max(5, 5 + this.wave);
    for (let i = 0; i < n; i++) {
      this.enemies.push({
        x: this.canvas.width + 40,
        y: 100 + Math.random() * (this.canvas.height - 200),
        hp: this.config.smallHP + this.wave * 5,
        speed: 0.5 + this.wave * 0.1,
        type: 'normal',
      });
    }
    this.nextWave = this.config.waveInterval;
  }
  attackManual(dmg) {
    this.hp -= dmg;
    if (this.hp <= 0) this.state = 'lost';
  }
  update(dt) {
    if (this.state !== 'playing') return;
    // wave timer
    this.waveTimer -= dt;
    if (this.waveTimer <= 0) { this.spawnWave(); this.waveTimer = this.nextWave; }
    // enemy movement
    for (const e of this.enemies) {
      e.x -= e.speed;
      if (e.x < -60) { this.hp -= e.hp; this.enemies = this.enemies.filter(x => x !== e); }
    }
    // enemies reach left = damage
    this.enemies = this.enemies.filter(e => e.x > -60);
    // apply towers
    const total = this.archers * this.config.smallDmg + this.catapults * this.config.midDmg + this.dragons * this.config.bigDmg;
    this.enemies.forEach(e => e.hp -= total * dt / 1000);
    this.enemies = this.enemies.filter(e => e.hp > 0);
    // check win: wave 10 complete with no enemies
    if (this.wave >= 10 && this.enemies.length === 0 && this.nextWave <= 0) this.state = 'won';
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('CASTLE DEFENSE', w / 2, 80);
    // HP bar
    ctx.fillStyle = '#c0392b'; ctx.fillRect(60, 140, w - 120, 40);
    ctx.fillStyle = '#e74c3c'; ctx.fillRect(60, 140, (w - 120) * (this.hp / this.config.initialHP), 40);
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif'; ctx.fillText(`HP: ${Math.round(this.hp)} / ${this.config.initialHP}`, w / 2, 170);
    // wave
    ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif'; ctx.fillText(`Wave: ${this.wave} / 10`, w / 2, 210);
    // enemies
    for (const e of this.enemies) {
      ctx.fillStyle = '#e67e22';
      ctx.fillRect(e.x, e.y, 40, 40);
      ctx.fillStyle = '#fff'; ctx.font = '14px sans-serif';
      ctx.fillText(`HP:${e.hp.toFixed(0)}`, e.x, e.y - 6);
    }
    // towers
    ctx.fillStyle = '#2c3e50'; ctx.fillRect(w - 160, 140, 140, 160);
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText(`Archers: ${this.archers} (+${this.config.smallDmg} each)`, w - 150, 160);
    ctx.fillText(`Catapults: ${this.catapults} (+${this.config.midDmg} each)`, w - 150, 180);
    ctx.fillText(`Dragons: ${this.dragons} (+${this.config.bigDmg} aoe)`, w - 150, 200);
    // state
    if (this.state === 'won') { ctx.fillStyle = '#2ecc71'; ctx.fillText('WIN: Survived 10 waves!', w / 2, h - 80); }
    if (this.state === 'lost') { ctx.fillStyle = '#e74c3c'; ctx.fillText('LOST: Castle destroyed!', w / 2, h - 80); }
    ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif'; ctx.fillText('!fire = attack | Like = +5 HP', w / 2, h - 40);
  }
}
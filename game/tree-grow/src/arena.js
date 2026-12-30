export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.tier = 0; // 0=seed, 1=sapling, 2= bush, 3=tree, 4=giant
    this.growth = 0; // 0-100 per tier
    this.state = 'playing'; // playing | won | lost
    this.timer = 0;
    this.trollTimer = 0;
  }
  reset() { this.tier = 0; this.growth = 0; this.state = 'playing'; this.timer = 0; this.trollTimer = 0; }
  addGrowth(n) { this.growth = Math.min(100, this.growth + n); }
  addTroll(n) { this.trollTimer = Math.max(0, this.trollTimer - n); }
  update(dt) {
    if (this.state !== 'playing') return;
    this.timer += dt;
    // grow slowly
    if (this.timer >= 5000) { // every 5s
      this.timer = 0;
      this.growth += 10;
      if (this.growth >= 100) {
        this.growth = 0;
        this.tier++;
      }
    }
    // troll effect
    if (this.trollTimer > 0) this.trollTimer -= dt;
    if (this.trollTimer <= 0 && this.tier < 4) {
      this.tier = Math.max(0, this.tier - 1);
      this.trollTimer = 0;
    }
    // win: tier 10 (giant)
    if (this.tier >= this.config.winTarget) this.state = 'won';
    // lose: can't happen really, but if tier goes below 0
    if (this.tier <= 0 && this.growth <= 0) this.state = 'lost';
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('TREE GROW', w / 2, 80);
    // draw tree by tier
    const tiers = ['🌱 Seed', '🌿 Sapling', '🌿 Bush', '🌳 Tree', '🌲 Giant'];
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(`Tier: ${tiers[this.tier]} (${this.tier}/${this.config.winTarget})`, w / 2, 120);
    ctx.fillText(`Growth: ${this.growth}%`, w / 2, 150);
    // draw tree
    ctx.fillStyle = '#2e8b57';
    const treeX = w / 2;
    if (this.tier >= 1) {
      ctx.fillRect(treeX - 40, h / 2 + 20, 80, 60); // trunk
    }
    if (this.tier >= 2) {
      ctx.fillStyle = '#7CFC00';
      ctx.beginPath();
      ctx.arc(treeX, h / 2 - 20, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    if (this.tier >= 3) {
      ctx.fillStyle = '#228B22';
      ctx.beginPath();
      ctx.arc(treeX, h / 2 - 50, 40, 0, Math.PI * 2);
      ctx.fill();
    }
    if (this.tier >= 4) {
      ctx.fillStyle = '#006400';
      ctx.beginPath();
      ctx.arc(treeX, h / 2 - 80, 50, 0, Math.PI * 2);
      ctx.fill();
    }
    // win/lose
    if (this.state === 'won') { ctx.fillStyle = '#2ecc71'; ctx.fillText('GIANT TREE!', w / 2, h - 80); }
    if (this.state === 'lost') { ctx.fillStyle = '#e74c3c'; ctx.fillText('STUMP!', w / 2, h - 80); }
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('Gift: +growth | !water: +10% | !troll: -1 tier | Like: +growth', w / 2, h - 40);
  }
}
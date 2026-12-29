export class Tower {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.blocks = []; // {x,y,w,h,color,type}
    this.wind = 0; this.windTimer = 0;
    this.stableTimer = 0; this.height = 0;
    this.state = 'playing'; // playing | won
    this.groundY = canvas.height - 120;
    this.w = canvas.width;
  }
  reset() { this.blocks = []; this.wind = 0; this.stableTimer = 0; this.height = 0; this.state = 'playing'; }
  addBlock(type) {
    const w = type === 'small' ? 60 : type === 'mid' ? 90 : 70;
    const h = type === 'big' ? 70 : type === 'mid' ? 40 : 30;
    const color = type === 'big' ? '#ffd700' : type === 'mid' ? '#7ed6df' : '#bdc3c7';
    // place on top of highest block near center with slight random offset
    let baseY = this.groundY;
    if (this.blocks.length) {
      const top = this.blocks.reduce((m, b) => Math.min(m, b.y), Infinity);
      baseY = top;
    }
    const cx = this.w / 2 + (Math.random() - 0.5) * 40 + this.wind * 2;
    this.blocks.push({ x: cx - w / 2, y: baseY - h, w, h, color, type, vy: 0, vx: 0 });
  }
  shake() { this.wind += (Math.random() < 0.5 ? -1 : 1) * 6; }
  update(dt) {
    if (this.state !== 'playing') return;
    // gravity & collision
    for (const b of this.blocks) {
      b.vy += 0.6;
      b.x += this.wind * 0.05 + b.vx;
      b.y += b.vy;
      b.vx *= 0.9;
      // ground collision
      if (b.y + b.h >= this.groundY) { b.y = this.groundY - b.h; b.vy = 0; }
      // stack collision with blocks below
      for (const o of this.blocks) {
        if (o === b) continue;
        if (b.y + b.h >= o.y && b.y < o.y && Math.abs((b.x + b.w / 2) - (o.x + o.w / 2)) < (b.w + o.w) / 2) {
          b.y = o.y - b.h; b.vy = 0;
        }
      }
    }
    // wind decay
    this.wind *= 0.99;
    // height
    if (this.blocks.length) {
      const top = this.blocks.reduce((m, b) => Math.min(m, b.y), Infinity);
      this.height = Math.round((this.groundY - top) / 10);
    }
    // stability check: no block moving fast
    const moving = this.blocks.some(b => Math.abs(b.vy) > 0.5 || Math.abs(b.vx) > 0.5);
    if (!moving && this.blocks.length > 0) this.stableTimer += dt;
    else this.stableTimer = 0;
    // win: height >= 20 (units) and stable 30s
    if (this.height >= 20 && this.stableTimer >= this.config.stableSeconds * 1000) {
      this.state = 'won';
    }
  }
  render(ctx) {
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('TOWER STACK', this.canvas.width / 2, 80);
    ctx.font = '24px sans-serif';
    ctx.fillText(`Height: ${this.height}  Stable: ${(this.stableTimer / 1000).toFixed(1)}s / ${this.config.stableSeconds}s`, this.canvas.width / 2, 120);
    if (this.state === 'won') ctx.fillText('WIN!', this.canvas.width / 2, 160);
    // ground
    ctx.fillStyle = '#2c3e50'; ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);
    // blocks
    for (const b of this.blocks) {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.strokeRect(b.x, b.y, b.w, b.h);
    }
    // wind indicator
    ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(`Wind: ${this.wind.toFixed(1)}`, 20, this.canvas.height - 40);
  }
}
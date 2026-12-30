export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.snakes = [
      { id: '1', color: '#e74c3c', segments: [{ x: 50, y: 100 }], dx: 1, dy: 0, speed: 2 },
      { id: '2', color: '#3498db', segments: [{ x: 70, y: 100 }], dx: -1, dy: 0, speed: 2 },
      { id: '3', color: '#f1c40f', segments: [{ x: 50, y: 120 }], dx: 0, dy: 1, speed: 2 },
      { id: '4', color: '#9b59b6', segments: [{ x: 70, y: 120 }], dx: 0, dy: -1, speed: 2 },
    ];
    this.food = null;
    this.state = 'running'; // running | finished
    this.timer = 30000; // 30 seconds
    this.growth = 3;
  }
  reset() {
    for (const s of this.snakes) {
      s.segments = [{ x: 50 + (Math.random() - 0.5) * 20, y: 100 + (Math.random() - 0.5) * 20 }];
      s.dx = 1; s.dy = 0; s.speed = 2;
    }
    this.food = null;
    this.timer = 30000;
    this.state = 'running';
  }
  addGrowth(teamIdx, n) { const s = this.snakes[teamIdx]; if (s) { for (let i = 0; i < n; i++) { const last = s.segments[s.segments.length - 1]; s.segments.push({ x: last.x + s.dx * s.speed, y: last.y + s.dy * s.speed }); } } }
  addTroll(teamIdx) { const s = this.snakes[teamIdx]; if (s) { s.speed = Math.max(0, s.speed - 1); } }
  update(dt) {
    if (this.state !== 'running') return;
    this.timer -= dt;
    if (this.timer <= 0) { this.state = 'finished'; }
    // move snakes
    for (const s of this.snakes) {
      // update head
      const head = { x: s.segments[0].x + s.dx * s.speed, y: s.segments[0].y + s.dy * s.speed };
      // wall collision
      if (head.x < 0 || head.x >= this.canvas.width - 20 || head.y < 0 || head.y >= this.canvas.height - 20) {
        s.segments = [];
        s.speed = 0;
      }
      // self collision
      for (let i = 2; i < s.segments.length; i++) {
        if (head.x === s.segments[i].x && head.y === s.segments[i].y) {
          s.segments = [];
          s.speed = 0;
        }
      }
      // food collision
      if (this.food && Math.hypot(head.x - this.food.x, head.y - this.food.y) < 20) {
        for (let i = 0; i < this.growth; i++) s.segments.push({ ...head });
        this.food = null;
      }
      // move segments
      for (let i = s.segments.length - 1; i > 0; i--) {
        s.segments[i] = { ...s.segments[i - 1] };
      }
      s.segments[0] = head;
    }
    // spawn food
    if (!this.food && Math.random() < 0.02) {
      this.food = { x: 100 + Math.random() * (this.canvas.width - 200), y: 100 + Math.random() * (this.canvas.height - 200) };
    }
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SNAKE ARENA', w / 2, 80);
    // draw snakes
    for (const s of this.snakes) {
      ctx.fillStyle = s.color;
      for (const seg of s.segments) { ctx.fillRect(seg.x, seg.y, 20, 20); }
      ctx.fillStyle = '#fff'; ctx.fillText(s.id, seg.x, seg.y - 6);
    }
    // food
    if (this.food) {
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath();
      ctx.arc(this.food.x, this.food.y, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    // timer
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(`Time: ${((this.timer % 60000) / 1000).toFixed(1)}s`, w / 2, 120);
    // win: longest snake
    if (this.state === 'finished') {
      const longest = this.snakes.reduce((a, b) => a.segments.length > b.segments.length ? a : b);
      ctx.fillStyle = '#2ecc71'; ctx.fillText(`GAME OVER! Longest: ${longest.id} (${longest.segments.length})`, w / 2, h / 2);
    }
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('Gift: +growth | !1 !2 !3 !4: control | !troll: slow lawan', w / 2, h - 60);
  }
}
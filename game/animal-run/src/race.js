export class Race {
  constructor(config, canvas) {
    this.config = config;
    this.canvas = canvas;
    this.state = 'idle'; // idle | racing | finished
    this.animals = config.animals.map((a, i) => ({
      ...a,
      idx: i,
      x: 0,
      speed: 0,
      finished: false,
      finishOrder: null,
    }));
    this.tribune = []; // viewer names
    this.winner = null;
    this.finishCount = 0;
    this.trackTop = 260;
    this.laneH = (canvas.height - this.trackTop - 200) / this.animals.length;
    this.finishX = canvas.width - 120;
    this.startX = 60;
  }
  reset() {
    for (const a of this.animals) {
      a.x = 0; a.speed = 0; a.finished = false; a.finishOrder = null;
    }
    this.winner = null;
    this.finishCount = 0;
    this.state = 'idle';
    setTimeout(() => { this.state = 'racing'; }, 1500);
  }
  start() { this.reset(); }
  sprint(code, amount) {
    const a = this.animals.find(x => x.code === code);
    if (!a || a.finished) return;
    a.speed = Math.min(a.speed + amount, 12);
  }
  applyItem(code, item) {
    const a = this.animals.find(x => x.code === code);
    if (!a || a.finished) return;
    if (item === 'turbo') a.speed = Math.min(a.speed + 6, 18);
    else if (item === 'slow') a.speed = Math.max(a.speed - 3, 0);
  }
  joinTribune(name) {
    if (this.tribune.includes(name)) return;
    this.tribune.push(name);
    if (this.tribune.length > 12) this.tribune.shift();
  }
  cheer(code) {
    const a = this.animals.find(x => x.code === code);
    if (a && !a.finished) a.speed = Math.min(a.speed + 1.5, 12);
  }
  update() {
    if (this.state !== 'racing') return;
    for (const a of this.animals) {
      if (a.finished) continue;
      a.speed *= 0.985;
      if (a.speed < 0.2) a.speed = 0.2;
      a.x += a.speed;
      if (a.x >= this.finishX - this.startX) {
        a.x = this.finishX - this.startX;
        a.finished = true;
        a.finishOrder = ++this.finishCount;
        if (!this.winner) { this.winner = a; this.state = 'finished'; }
      }
    }
  }
  render(ctx) {
    ctx.fillStyle = '#0f0f1e';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    // title
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ANIMAL RUN', this.canvas.width / 2, 80);
    ctx.font = '24px sans-serif';
    ctx.fillText(this.state === 'idle' ? 'Get ready...' : this.state === 'finished' ? `Winner: ${this.winner.flag} ${this.winner.name}` : 'Racing!', this.canvas.width / 2, 120);

    // track
    for (let i = 0; i < this.animals.length; i++) {
      const a = this.animals[i];
      const y = this.trackTop + i * this.laneH;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(this.startX, y, this.finishX - this.startX, this.laneH - 6);
      // finish line
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(this.finishX, y);
      ctx.lineTo(this.finishX, y + this.laneH - 6);
      ctx.stroke();
      // animal
      ctx.font = '40px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(a.flag, this.startX + a.x, y + this.laneH / 2 + 12);
      ctx.font = '18px sans-serif';
      ctx.fillStyle = a.color;
      ctx.fillText(a.name, this.startX + a.x + 46, y + this.laneH / 2 + 8);
    }
    // tribune
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(40, this.canvas.height - 160, this.canvas.width - 80, 120);
    ctx.fillStyle = '#fff';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Tribune: ' + this.tribune.join(', '), 50, this.canvas.height - 120);
    ctx.fillText('Cheer: !cheer US  |  Join: !join', 50, this.canvas.height - 90);
  }
}
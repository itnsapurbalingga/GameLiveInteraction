export class Grid {
  constructor(cols, rows) {
    this.cols = cols;
    this.rows = rows;
    this.cells = new Array(cols * rows).fill(null);
  }
  index(x, y) { return y * this.cols + x; }
  get filledCount() { return this.cells.filter(c => c !== null).length; }
  get total() { return this.cells.length; }
  isFull() { return this.filledCount === this.total; }
  emptyIndices() {
    const out = [];
    for (let i = 0; i < this.cells.length; i++) if (this.cells[i] === null) out.push(i);
    return out;
  }
  filledIndices() {
    const out = [];
    for (let i = 0; i < this.cells.length; i++) if (this.cells[i] !== null) out.push(i);
    return out;
  }
  fillRandom(n, gifter, color) {
    const empties = this.emptyIndices();
    const count = Math.min(n, empties.length);
    // shuffle empties
    for (let i = empties.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [empties[i], empties[j]] = [empties[j], empties[i]];
    }
    for (let k = 0; k < count; k++) {
      this.cells[empties[k]] = { gifter, color };
    }
    return count;
  }
  bomb(n) {
    const filled = this.filledIndices();
    const count = Math.min(n, filled.length);
    for (let i = filled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [filled[i], filled[j]] = [filled[j], filled[i]];
    }
    for (let k = 0; k < count; k++) {
      this.cells[filled[k]] = null;
    }
    return count;
  }
  reset() {
    this.cells.fill(null);
  }
  render(ctx, cellSize, offsetX, offsetY) {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const i = this.index(x, y);
        const c = this.cells[i];
        const px = offsetX + x * cellSize;
        const py = offsetY + y * cellSize;
        ctx.fillStyle = c ? c.color : '#1a1a2e';
        ctx.fillRect(px + 2, py + 2, cellSize - 4, cellSize - 4);
        if (c) {
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.font = `${Math.floor(cellSize * 0.25)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(c.gifter.slice(0, 6), px + cellSize / 2, py + cellSize / 2 + 4);
        }
      }
    }
    // grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= this.cols; x++) {
      ctx.beginPath();
      ctx.moveTo(offsetX + x * cellSize, offsetY);
      ctx.lineTo(offsetX + x * cellSize, offsetY + this.rows * cellSize);
      ctx.stroke();
    }
    for (let y = 0; y <= this.rows; y++) {
      ctx.beginPath();
      ctx.moveTo(offsetX, offsetY + y * cellSize);
      ctx.lineTo(offsetX + this.cols * cellSize, offsetY + y * cellSize);
      ctx.stroke();
    }
  }
}
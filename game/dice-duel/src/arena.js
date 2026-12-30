export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.score1 = 0; this.score2 = 0;
    this.round = 0; this.maxRounds = 3;
    this.state = 'rolling'; // rolling | round-end | game-over
    this.dice1 = 0; this.dice2 = 0;
    this.target = config.winTarget;
  }
  reset() { this.score1 = 0; this.score2 = 0; this.round = 0; this.dice1 = 0; this.dice2 = 0; this.state = 'rolling'; }
  rollDice(player) {
    const d = Math.floor(Math.random() * 6) + 1;
    if (player === '1') { this.dice1 = d; this.score1 += d; }
    else { this.dice2 += d; this.score2 += d; }
    if (this.score1 >= this.target || this.score2 >= this.target) this.state = 'round-end';
  }
  update(_dt) {
    if (this.state === 'round-end') {
      this.round++;
      if (this.round >= this.maxRounds) {
        this.state = 'game-over';
        if (this.score1 > this.score2) this.winner = '1';
        else if (this.score2 > this.score1) this.winner = '2';
        else this.winner = 'draw';
      } else {
        this.state = 'rolling';
        this.dice1 = 0; this.dice2 = 0;
      }
    }
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#1a1a2e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('DICE DUEL', w / 2, 80);
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(`Round: ${this.round + 1}/3  P1: ${this.score1}  P2: ${this.score2}`, w / 2, 120);
    // dice
    const diceSize = 80;
    // dice 1
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(w / 2 - 100, h / 2, diceSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(this.dice1, w / 2 - 100, h / 2 + 12);
    // dice 2
    ctx.fillStyle = '#3498db';
    ctx.beginPath();
    ctx.arc(w / 2 + 100, h / 2, diceSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(this.dice2, w / 2 + 100, h / 2 + 12);
    // result
    if (this.state === 'round-end') {
      ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif';
      if (this.winner === '1') ctx.fillText('P1 WINS this round!', w / 2 - 100, h / 2 + 50);
      else if (this.winner === '2') ctx.fillText('P2 WINS this round!', w / 2 - 100, h / 2 + 50);
      else ctx.fillText('DRAW!', w / 2 - 100, h / 2 + 50);
    }
    if (this.state === 'game-over') {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 36px sans-serif';
      if (this.winner === 'draw') ctx.fillText('DRAW!', w / 2, h / 2);
      else ctx.fillText(`P${this.winner} WINS GAME!`, w / 2, h / 2);
    }
    ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
    ctx.fillText('!roll | Gift: +points | Like: +1 point', w / 2, h - 80);
  }
}
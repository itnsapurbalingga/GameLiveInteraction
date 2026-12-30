export class Arena {
  constructor(config, canvas) {
    this.config = config; this.canvas = canvas;
    this.choice = null; // 'attack', 'hug', 'run', etc.
    this.votes = { attack: 0, hug: 0, run: 0, other: 0 };
    this.state = 'waiting'; // waiting | voting | result
    this.round = 0;
    this.narrative = '';
  }
  reset() { this.choice = null; this.votes = { attack: 0, hug: 0, run: 0, other: 0 }; this.state = 'waiting'; this.round++; this.narrative = ''; }
  vote(choice) {
    if (choice === 'attack' || choice === 'hug' || choice === 'run') this.votes[choice]++;
    else this.votes.other++;
  }
  startRound() { this.state = 'voting'; this.timer = 10000; } // 10 seconds to vote
  update(dt) {
    if (this.state === 'voting') {
      this.timer -= dt;
      if (this.timer <= 0) this.state = 'result';
    }
    if (this.state === 'result') {
      // determine most voted
      const choices = ['attack', 'hug', 'run'];
      let maxChoice = 'attack';
      let maxVotes = this.votes.attack;
      for (const c of choices) {
        if (this.votes[c] > maxVotes) { maxVotes = this.votes[c]; maxChoice = c; }
      }
      this.choice = maxChoice;
      this.narrative = `Round ${this.round}: ${maxChoice} chosen!`;
      this.state = 'waiting';
      this.timer = 3000;
      // reset votes for next round
      this.votes = { attack: 0, hug: 0, run: 0, other: 0 };
    }
  }
  render(ctx) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.fillStyle = '#0f0f1e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('DRAMA KING', w / 2, 80);
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
    ctx.fillText(this.state === 'waiting' ? 'Vote: !attack !hug !run' : this.narrative, w / 2, 120);
    ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif';
    ctx.fillText(`Votes: Attack=${this.votes.attack} Hug=${this.votes.hug} Run=${this.votes.run}`, w / 2, 160);
    // choices
    ctx.fillText('!attack  !hug  !run', w / 2, h - 80);
    if (this.state === 'result') {
      ctx.fillStyle = '#2ecc71'; ctx.fillText(`Winner: ${this.choice}!`, w / 2, h - 40);
    }
  }
}
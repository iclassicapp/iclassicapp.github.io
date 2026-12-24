/* The surprise. */
(() => {
  'use strict';
  const iC = (window.iC = window.iC || {});
  const W = 100, H = 75, PADDLE = 22, LINE = 69, R = 2.4, SEG = 3.4, TOP = 9;
  const SHAPES = [[2, 3, 4, 5, 5, 4, 3, 2], [5, 3, 4, 2, 2, 4, 3, 5], [3, 5, 3, 5, 5, 3, 5, 3], [4, 4, 5, 5, 5, 5, 4, 4]];
  let best = 0;

  iC.VinylBounce = class {
    constructor() {
      Object.assign(this, { state: 'ready', paddle: W / 2, vx: 0, vy: 0, score: 0, lives: 3, level: 1, spin: 0, shown: '' });
      this.newBars(); this.rest();
    }
    get speed() { return 46 + Math.min(this.level - 1, 6) * 5; }
    newBars() { this.bars = [...SHAPES[(this.level - 1) % SHAPES.length]]; }
    rest() { Object.assign(this, { state: 'ready', vx: 0, vy: 0, x: this.paddle, y: LINE - R - 0.6 }); }
    aim(angle) { this.vx = Math.sin(angle) * this.speed; this.vy = -Math.cos(angle) * this.speed; }
    move(steps) {
      if (this.state !== 'ready' && this.state !== 'playing') return;
      this.paddle = Math.min(Math.max(this.paddle + steps * 5.5, PADDLE / 2), W - PADDLE / 2);
      if (this.state === 'ready') this.x = this.paddle;
    }
    press() {
      if (this.state === 'ready') { this.aim(this.paddle >= W / 2 ? 0.45 : -0.45); this.state = 'playing'; }
      else if (this.state === 'playing') this.state = 'paused';
      else if (this.state === 'paused') this.state = 'playing';
      else { Object.assign(this, { score: 0, lives: 3, level: 1 }); this.newBars(); this.rest(); }
    }
    pause() { if (this.state === 'playing') this.state = 'paused'; }

    /** Moves everything on; true when the record met the paddle. */
    step(seconds) {
      if (this.state !== 'playing') return false;
      const dt = Math.min(seconds, 1 / 30) / 4;
      let bounced = false;
      for (let i = 0; i < 4 && this.state === 'playing'; i++) bounced = this.advance(dt) || bounced;
      this.spin += seconds * 6;
      return bounced;
    }
    advance(dt) {
      const bx = this.x, by = this.y;
      let bounced = false;
      this.x += this.vx * dt; this.y += this.vy * dt;
      if (this.x < R) { this.x = R; this.vx = Math.abs(this.vx); }
      if (this.x > W - R) { this.x = W - R; this.vx = -Math.abs(this.vx); }
      if (this.y < R) { this.y = R; this.vy = Math.abs(this.vy); }
      if (this.vy > 0 && by <= LINE - R && this.y >= LINE - R && Math.abs(this.x - this.paddle) <= PADDLE / 2 + R) {
        this.aim(Math.max(-1, Math.min(1, (this.x - this.paddle) / (PADDLE / 2))) * 1.05);
        this.y = LINE - R;
        bounced = true;
      }
      this.hit(bx, by);
      if (this.y > H + R) { this.lives -= 1; if (this.lives) this.rest(); else { this.state = 'over'; best = Math.max(best, this.score); } }
      return bounced;
    }
    bar(i) {
      const w = W / 8;
      return this.bars[i] > 0 ? { x: i * w + 0.6, y: TOP, w: w - 1.2, h: this.bars[i] * SEG } : null;
    }
    hit(bx, by) {
      for (let i = 0; i < 8; i++) {
        const b = this.bar(i);
        if (!b || this.x < b.x - R || this.x > b.x + b.w + R || this.y < b.y - R || this.y > b.y + b.h + R) continue;
        if (by >= b.y + b.h + R || by <= b.y - R) this.vy = by >= b.y + b.h + R ? Math.abs(this.vy) : -Math.abs(this.vy);
        else this.vx = bx < b.x + b.w / 2 ? -Math.abs(this.vx) : Math.abs(this.vx);
        this.x = bx; this.y = by;
        this.bars[i] -= 1;
        this.score += 10;
        if (this.bars.every((n) => n === 0)) { this.level += 1; this.score += 100; this.newBars(); this.rest(); }
        best = Math.max(best, this.score);
        return;
      }
    }

    draw(canvas, over) {
      const ratio = Math.min(devicePixelRatio || 1, 3), w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w) return;
      if (canvas.width !== Math.round(w * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
      const css = getComputedStyle(canvas), ink = css.getPropertyValue('--text'), accent = css.getPropertyValue('--sel1');
      const g = canvas.getContext('2d'), k = Math.min(w / W, h / H) * ratio;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.setTransform(k, 0, 0, k, (canvas.width - W * k) / 2, (canvas.height - H * k) / 2);
      const box = (x, y, bw, bh, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, bw, bh, r); else g.rect(x, y, bw, bh); g.fill(); };
      const dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); };
      g.fillStyle = accent;
      for (let i = 0; i < 8; i++) {
        const b = this.bar(i);
        if (b) for (let n = 0; n < this.bars[i]; n++) { g.globalAlpha = 1 - n * 0.13; box(b.x, b.y + n * SEG, b.w, SEG - 0.8, 0.6); }
      }
      g.globalAlpha = 1;
      g.fillStyle = ink; box(this.paddle - PADDLE / 2, LINE, PADDLE, 2.6, 1.3);
      const { x, y } = this;
      g.fillStyle = '#000'; dot(x, y, R); g.fill();
      g.strokeStyle = ink; g.globalAlpha = 0.45; g.lineWidth = 0.3; g.stroke();
      g.strokeStyle = '#fff'; g.globalAlpha = 0.18; g.lineWidth = 0.2; dot(x, y, R * 0.7); g.stroke();
      g.globalAlpha = 1;
      g.fillStyle = '#ff9500'; dot(x, y, R * 0.4); g.fill();
      g.fillStyle = '#fff'; dot(x + Math.cos(this.spin) * R * 0.25, y + Math.sin(this.spin) * R * 0.25, 0.25); g.fill();

      const text = { ready: ['Turn the wheel to move', 'Press the centre button'], paused: ['Paused', 'Press the centre button'], over: ['Game over', `Best ${best}`] }[this.state];
      const html = `<p><span>Score ${this.score}</span><i>${[0, 1, 2].map((i) => `<u class="${i < this.lives ? 'on' : ''}"></u>`).join('')}</i></p>${text ? `<div><b>${text[0]}</b><span>${text[1]}</span></div>` : ''}`;
      if (html !== this.shown) { this.shown = html; over.innerHTML = html; }
    }
  };
})();

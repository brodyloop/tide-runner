// Original sound effects, synthesized live with WebAudio — no audio files.
// Every call is a no-op until the first user gesture unlocks the context.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.master = null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  tone(freq, seconds, type = 'sine', slideTo = null, delay = 0) {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + seconds);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(1, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  collect() {
    this.tone(880, 0.09, 'sine', 1320);
    this.tone(1320, 0.12, 'sine', null, 0.06);
  }

  nearMiss() {
    this.tone(280, 0.16, 'triangle', 940);
  }

  hit() {
    this.tone(140, 0.28, 'square', 55);
    this.tone(70, 0.3, 'sawtooth', 40, 0.02);
  }

  waveUp() {
    this.tone(523, 0.12, 'triangle');
    this.tone(659, 0.12, 'triangle', null, 0.09);
    this.tone(784, 0.2, 'triangle', null, 0.18);
  }

  start() {
    this.tone(523, 0.1, 'triangle', 784);
    this.tone(784, 0.14, 'triangle', null, 0.08);
  }

  gameOver() {
    this.tone(392, 0.22, 'triangle');
    this.tone(330, 0.22, 'triangle', null, 0.2);
    this.tone(262, 0.4, 'triangle', null, 0.4);
  }
}

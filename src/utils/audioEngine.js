// Soft romantic ambient piano & chime synthesizer using Web Audio API
// Zero external dependencies, works 100% offline.

class RomanticAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.timer = null;
    this.step = 0;

    // Gentle romantic progression: Fmaj7 -> Dm9 -> Bbmaj7 -> Csus4/C
    this.chords = [
      [174.61, 220.0, 261.63, 329.63, 440.0], // Fmaj7
      [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
      [116.54, 174.61, 220.0, 293.66, 349.23], // Bbmaj7
      [130.81, 196.0, 261.63, 329.63, 392.0], // Cmaj
    ];
    this.melody = [
      523.25, 659.25, 587.33, 523.25,
      440.0, 523.25, 587.33, 440.0,
      587.33, 698.46, 659.25, 587.33,
      523.25, 392.0, 440.0, 523.25,
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.22;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  playNote(freq, startOffset, duration, volume = 0.08, type = 'sine') {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.14;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    osc2.connect(subGain);
    subGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  start() {
    if (this.isPlaying) return;
    if (!this.ensureContext()) return;
    this.isPlaying = true;
    this.tick();
    this.timer = window.setInterval(() => this.tick(), 950);
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  tick() {
    if (!this.isPlaying) return;
    const chordIdx = Math.floor(this.step / 4) % this.chords.length;
    const beatInBar = this.step % 4;
    const chord = this.chords[chordIdx];

    if (beatInBar === 0) {
      // Soft rolled warm pad chord
      chord.forEach((f, i) => {
        this.playNote(f, i * 0.09, 3.8, 0.045, 'sine');
      });
    }

    // Gentle piano melody note
    const melNote = this.melody[this.step % this.melody.length];
    if (beatInBar !== 3 || Math.random() > 0.35) {
      this.playNote(melNote, 0.02, 1.9, 0.055, 'sine');
    }

    this.step++;
  }

  playCelebrationChime() {
    if (!this.ensureContext()) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.playNote(f, i * 0.09, 1.8, 0.11, 'sine');
    });
  }

  playSoftPop() {
    if (!this.ensureContext()) return;
    this.playNote(440, 0, 0.25, 0.06, 'triangle');
  }
}

export const audioEngine = new RomanticAudioEngine();

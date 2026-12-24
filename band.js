/* The band behind the Demo Library. In the app these songs are silent; here
   every one of them gets its own tune, played live by the browser: no
   recordings, no samples, nothing borrowed. Each artist has a sound, each
   song its own key, speed, chords and melody, always the same ones. */
(() => {
  'use strict';
  const iC = (window.iC = window.iC || {});

  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  /** A number from 0 to 1 that is always the same for the same song and place. */
  function luck(a, b = 0, c = 0) {
    let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263) ^ Math.imul(c + 1, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = Math.imul(h ^ (h >>> 16), 2246822519);
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  }
  const pick = (list, r) => list[Math.floor(r * list.length)];

  const MODES = {
    major: { scale: [0, 2, 4, 5, 7, 9, 11], tune: [0, 2, 4, 7, 9] },
    minor: { scale: [0, 2, 3, 5, 7, 8, 10], tune: [0, 3, 5, 7, 10] },
    dorian: { scale: [0, 2, 3, 5, 7, 9, 10], tune: [0, 3, 5, 7, 10] },
    dusty: { scale: [0, 2, 4, 5, 7, 9, 10], tune: [0, 2, 4, 7, 9] },
  };

  /* One entry per artist, in the library's order. Beats are in sixteenths. */
  const STYLES = [
    { // Neon Harbor: night-drive synths
      mode: 'minor', bpm: [98, 108], chords: [[0, 5, 2, 6], [0, 3, 5, 6], [5, 6, 0, 2]],
      pad: 'saw', bass: 'drive', kick: [0, 8], snare: [4, 12], snareKind: 'big', hat: [0, 2, 4, 6, 8, 10, 12, 14],
      comp: 'arp', lead: 'soft', tune: [[0, 3, 6, 10], [0, 6, 8, 12], [2, 6, 10, 12]], gain: 0.92,
    },
    { // Velvet Static: slow, dusty beats
      mode: 'dorian', bpm: [76, 85], swing: 0.17, chords: [[0, 3, 0, 4], [1, 4, 0, 5], [0, 5, 3, 4]],
      pad: null, bass: 'round', kick: [0, 7, 10], snare: [4, 12], snareKind: 'soft', hat: [0, 2, 4, 6, 8, 10, 12, 14],
      comp: 'keys', lead: 'bell', tune: [[2, 6, 7, 10], [0, 3, 10, 14], [4, 7, 11]], crackle: true, gain: 1.15,
    },
    { // Northbound Lights: wide and slow
      mode: 'major', bpm: [66, 74], chords: [[0, 4, 5, 3], [3, 0, 4, 5], [0, 2, 3, 3]],
      pad: 'glass', bass: 'deep', kick: [0], snare: [], hat: [], late: 8,
      comp: 'drops', lead: 'bell', tune: [[0, 6, 12], [4, 8, 14], [0, 8]], gain: 1.2,
    },
    { // Mira Solé: warm evening guitar
      mode: 'major', bpm: [94, 104], chords: [[0, 5, 1, 4], [1, 4, 0, 5], [3, 2, 1, 4]],
      pad: null, bass: 'round', kick: [0, 8], snare: [3, 6, 12], snareKind: 'rim', hat: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15], shaker: true,
      comp: 'nylon', lead: 'flute', tune: [[0, 4, 6, 10], [2, 6, 12], [0, 3, 8, 14]], gain: 1.05,
    },
    { // Glass Avenue: a small club, late
      mode: 'minor', bpm: [118, 123], chords: [[0, 0, 5, 6], [0, 3, 0, 4], [5, 5, 6, 0]],
      pad: 'glass', bass: 'off', kick: [0, 4, 8, 12], snare: [4, 12], snareKind: 'clap', hat: [2, 6, 10, 14], open: true,
      comp: 'stab', lead: 'soft', tune: [[3, 6, 11], [0, 3, 6, 14], [6, 10, 12]], gain: 0.85,
    },
    { // Copper Moon: a dusty road
      mode: 'dusty', bpm: [84, 94], swing: 0.1, chords: [[0, 6, 3, 0], [0, 3, 0, 4], [5, 3, 0, 4]],
      pad: null, bass: 'round', kick: [0, 8, 10], snare: [4, 12], snareKind: 'brush', hat: [2, 6, 10, 14],
      comp: 'picking', lead: 'slide', tune: [[0, 6, 8, 12], [2, 4, 8], [0, 3, 6, 12]], gain: 1.1,
    },
    { // The Paper Planes Club: running downhill
      mode: 'major', bpm: [114, 124], chords: [[0, 4, 5, 3], [3, 0, 4, 5], [0, 3, 5, 4]],
      pad: null, bass: 'drive', kick: [0, 6, 8], snare: [4, 12], snareKind: 'clap', hat: [0, 2, 4, 6, 8, 10, 12, 14],
      comp: 'strum', lead: 'glock', tune: [[0, 2, 4, 8, 12], [0, 4, 6, 10, 12], [0, 3, 6, 8]], gain: 0.95,
    },
  ];

  /** What a song is made of, worked out from its number in the library. */
  function score(track) {
    const s = track.seed, style = STYLES[track.artistIndex], mode = MODES[style.mode];
    const bpm = Math.round(style.bpm[0] + luck(s, 1) * (style.bpm[1] - style.bpm[0]));
    const root = 48 + Math.floor(luck(s, 2) * 12) - 5;      // the key, around low C
    const chords = pick(style.chords, luck(s, 3));
    // Two short phrases: rhythm from the artist, notes walked from a chord note.
    const phrase = (k) => {
      let at = Math.floor(luck(s, 10 + k) * 3) + 2;
      const notes = [];
      for (let bar = 0; bar < 2; bar++) {
        for (const beat of pick(style.tune, luck(s, 20 + k, bar))) {
          at += pick([-2, -1, -1, 0, 1, 1, 2], luck(s, 30 + k, bar * 16 + beat));
          at = Math.max(0, Math.min(9, at));
          notes.push({ step: bar * 16 + beat, at });
        }
      }
      return notes;
    };
    const step = 60 / bpm / 4;
    return { s, style, mode, bpm, root, chords, phrases: [phrase(0), phrase(1)], step, bars: Math.floor(track.duration / (step * 16)) };
  }

  /* ------------------------------------------------------------ the room */
  class Studio {
    constructor(ctx) {
      this.ctx = ctx;
      const c = ctx;
      this.volume = c.createGain();
      this.volume.gain.value = 0.4;
      const limit = c.createDynamicsCompressor();
      limit.threshold.value = -4; limit.ratio.value = 18; limit.attack.value = 0.002; limit.release.value = 0.12; limit.knee.value = 2;
      const glue = c.createDynamicsCompressor();
      glue.threshold.value = -20; glue.ratio.value = 2.4; glue.attack.value = 0.012; glue.release.value = 0.2;
      this.mix = c.createGain();
      this.mix.gain.value = 0.46;
      const warm = c.createBiquadFilter();
      warm.type = 'highshelf'; warm.frequency.value = 5200; warm.gain.value = 1.5;
      const rumble = c.createBiquadFilter();
      rumble.type = 'highpass'; rumble.frequency.value = 32;
      this.mix.connect(rumble).connect(warm).connect(glue).connect(limit).connect(this.volume).connect(c.destination);

      this.verb = c.createConvolver();
      this.verb.buffer = this.hall(2.6);
      const back = c.createGain(); back.gain.value = 1.3;
      this.verb.connect(back).connect(this.mix);

      this.hiss = this.buffer(1.5, (_, i, d) => { d[i] = Math.random() * 2 - 1; });
      this.strings = new Map();
    }

    buffer(sec, fill, channels = 1) {
      const b = this.ctx.createBuffer(channels, Math.max(1, Math.ceil(sec * this.ctx.sampleRate)), this.ctx.sampleRate);
      for (let ch = 0; ch < channels; ch++) {
        const d = b.getChannelData(ch);
        for (let i = 0; i < d.length; i++) fill(i / this.ctx.sampleRate, i, d);
      }
      return b;
    }

    /** A soft hall: noise that dies away and gets darker as it does. */
    hall(sec) {
      const rate = this.ctx.sampleRate, b = this.ctx.createBuffer(2, Math.ceil(sec * rate), rate);
      for (let ch = 0; ch < 2; ch++) {
        const d = b.getChannelData(ch);
        let low = 0, power = 0;
        for (let i = 0; i < d.length; i++) {
          const t = i / rate, k = 0.55 * Math.exp(-t * 1.6) + 0.04;
          low += ((Math.random() * 2 - 1) - low) * k;
          d[i] = low * Math.exp(-t * 2.5) * Math.min(1, t / 0.012);
          power += d[i] * d[i];
        }
        const g = 1 / Math.sqrt(power);
        for (let i = 0; i < d.length; i++) d[i] *= g;
      }
      return b;
    }

    /** A plucked string (a burst of noise running round a loop), made once per note. */
    string(note, bright) {
      const key = note + ':' + bright;
      if (!this.strings.has(key)) {
        const rate = this.ctx.sampleRate, n = Math.max(2, Math.round(rate / hz(note) - 0.5));
        const sec = 1.9, b = this.ctx.createBuffer(1, Math.ceil(sec * rate), rate), d = b.getChannelData(0);
        const loop = new Float32Array(n);
        let low = 0, mean = 0;
        for (let i = 0; i < n; i++) { low += ((luck(note, i) * 2 - 1) - low) * bright; loop[i] = low; mean += low / n; }
        let peak = 0;
        for (let i = 0; i < n; i++) { loop[i] -= mean; peak = Math.max(peak, Math.abs(loop[i])); }
        const keep = 0.5 ** (n / rate / 0.42);
        for (let i = 0, p = 0; i < d.length; i++) {
          const q = (p + 1) % n;
          d[i] = (loop[p] / peak) * Math.min(1, (d.length - i) / 2400);
          loop[p] = (loop[p] + loop[q]) * 0.5 * keep;
          p = q;
        }
        this.strings.set(key, { buffer: b, tune: hz(note) / (rate / (n + 0.5)) });
      }
      return this.strings.get(key);
    }
  }

  /* --------------------------------------------- one song being played */
  class Performance {
    constructor(studio, track) {
      this.o = studio;
      this.song = score(track);
      const c = studio.ctx, { style, step } = this.song;
      this.out = c.createGain();
      this.out.gain.value = style.gain;
      this.out.connect(studio.mix);
      this.duck = c.createGain();               // chords and bass bow to the kick
      this.duck.connect(this.out);
      this.send = c.createGain();
      this.send.connect(studio.verb);
      this.echo = c.createDelay(1.5);
      this.echo.delayTime.value = step * 3;
      const again = c.createGain(); again.gain.value = 0.34;
      const dark = c.createBiquadFilter(); dark.type = 'lowpass'; dark.frequency.value = 2600;
      const side = c.createStereoPanner(); side.pan.value = 0.35;
      this.echo.connect(dark).connect(again).connect(this.echo);
      dark.connect(side).connect(this.out);
      dark.connect(this.send);
      if (style.crackle) {
        const b = c.createBufferSource();
        b.buffer = studio.buffer(4, (_, i, d) => { d[i] = Math.random() < 0.00011 ? (Math.random() * 2 - 1) * 0.5 : (Math.random() * 2 - 1) * 0.006; });
        b.loop = true;
        const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.4;
        const g = c.createGain(); g.gain.value = 0.3;
        b.connect(f).connect(g).connect(this.out);
        b.start();
        this.dust = b;
      }
    }

    end(fade = 0.06) {
      const c = this.o.ctx, t = c.currentTime;
      for (const g of [this.out, this.send]) {
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(g.gain.value, t);
        g.gain.linearRampToValueAtTime(0, t + fade);
      }
      setTimeout(() => {
        try { this.dust?.stop(); } catch { /* never started */ }
        for (const n of [this.out, this.send, this.duck, this.echo]) n.disconnect();
      }, fade * 1000 + 80);
    }

    /* --- small parts every instrument is built from --- */
    env(t, peak, attack, hold, tail, to = this.out) {
      const g = this.o.ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + attack);
      if (hold) g.gain.setValueAtTime(peak, t + attack + hold);
      g.gain.setTargetAtTime(0, t + attack + hold, tail / 3);
      if (to) g.connect(to);
      return g;
    }
    osc(type, f, t, end, to, detune = 0) {
      const o = this.o.ctx.createOscillator();
      o.type = type; o.frequency.value = f; o.detune.value = detune;
      o.connect(to); o.start(t); o.stop(end);
      return o;
    }
    pan(x, to) { const p = this.o.ctx.createStereoPanner(); p.pan.value = x; p.connect(to); return p; }
    low(f, q, to, type = 'lowpass') {
      const b = this.o.ctx.createBiquadFilter();
      b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to);
      return b;
    }
    also(node, to, amount) { const g = this.o.ctx.createGain(); g.gain.value = amount; node.connect(g).connect(to); }
    noise(t, sec, to, at = 0) {
      const b = this.o.ctx.createBufferSource();
      b.buffer = this.o.hiss; b.connect(to); b.start(t, at, sec);
    }

    /* --- drums --- */
    kick(t, v) {
      const deep = this.song.style.kick.length === 4;
      const g = this.env(t, 0.66 * v, 0.002, 0.02, deep ? 0.27 : 0.22);
      const o = this.osc('sine', 150, t, t + 0.5, g);
      o.frequency.setValueAtTime(deep ? 190 : 150, t);
      o.frequency.exponentialRampToValueAtTime(48, t + 0.07);
      this.noise(t, 0.02, this.low(3200, 0.5, this.env(t, 0.3 * v, 0.001, 0, 0.012)));
      const d = this.duck.gain, depth = deep ? 0.35 : 0.68;
      d.setTargetAtTime(depth, t, 0.004);
      d.setTargetAtTime(1, t + 0.05, deep ? 0.075 : 0.06);
    }
    snare(t, v, kind) {
      const at = luck(Math.round(t * 1000)) * 0.5;
      if (kind === 'rim') {
        const g = this.env(t, 0.26 * v, 0.001, 0, 0.05);
        this.osc('triangle', 1680, t, t + 0.1, g); this.osc('sine', 1130, t, t + 0.1, g);
        this.also(g, this.send, 0.3);
        return;
      }
      if (kind === 'clap') {
        const f = this.low(1500, 0.9, this.out, 'bandpass');
        for (const [d, p, l] of [[0, 0.5, 0.018], [0.011, 0.5, 0.018], [0.022, 0.66, 0.16]]) this.noise(t + d, 0.3, this.env(t + d, p * v, 0.001, 0, l, f), at);
        this.also(f, this.send, 0.3);
        return;
      }
      const big = kind === 'big', brush = kind === 'brush';
      const g = this.env(t, (brush ? 0.36 : 0.5) * v, brush ? 0.012 : 0.001, 0, big ? 0.24 : 0.17);
      this.noise(t, 0.5, this.low(big ? 1900 : 2300, 0.5, g, 'bandpass'), at);
      if (!brush) {
        const b = this.env(t, 0.3 * v, 0.001, 0, 0.11);
        const o = this.osc('triangle', 220, t, t + 0.25, b);
        o.frequency.exponentialRampToValueAtTime(165, t + 0.05);
      }
      this.also(g, this.send, big ? 0.55 : 0.16);
    }
    hat(t, v, open) {
      const g = this.env(t, (open ? 0.24 : this.song.style.shaker ? 0.2 : 0.23) * v, this.song.style.shaker ? 0.014 : 0.001, 0, open ? 0.2 : 0.045, this.pan(0.22, this.out));
      this.noise(t, open ? 0.35 : 0.1, this.low(this.song.style.shaker ? 5200 : 7600, 0.7, g, 'highpass'), luck(Math.round(t * 997)));
    }

    /* --- low notes --- */
    bass(t, note, len, v) {
      const kind = this.song.style.bass, f = hz(note), end = t + len + 0.4;
      if (kind === 'drive' || kind === 'off') {
        const g = this.env(t, 0.23 * v, 0.005, Math.max(0, len - 0.03), 0.08, this.duck);
        const w = this.low(900, 3, g);
        w.frequency.setValueAtTime(kind === 'off' ? 1700 : 1400, t);
        w.frequency.setTargetAtTime(420, t, 0.07);
        this.osc('sawtooth', f, t, end, w); this.osc('sawtooth', f, t, end, w, 9);
        this.osc('sine', f, t, end, g);
      } else {
        const g = this.env(t, (kind === 'deep' ? 0.2 : 0.3) * v, kind === 'deep' ? 0.12 : 0.008, len, kind === 'deep' ? 0.8 : 0.14, this.duck);
        this.osc('sine', f, t, end + 0.6, g);
        const top = this.env(t, 0.24 * v, 0.006, 0, 0.6, this.low(1100, 0.7, this.duck));      // heard on small speakers
        this.osc('triangle', f * 2, t, end, top);
      }
    }

    /* --- chords and tunes --- */
    pad(t, notes, len, v) {
      const glass = this.song.style.pad === 'glass';
      const g = this.env(t, (glass ? 0.075 : 0.062) * v, Math.min(0.5, len * 0.25), len * 0.72, 0.7, this.duck);
      const w = this.low(glass ? 1500 : 700, 0.8, g);
      w.frequency.setValueAtTime(glass ? 1600 : 1100, t);
      w.frequency.linearRampToValueAtTime(glass ? 2800 : 2600, t + len * 0.55);
      w.frequency.linearRampToValueAtTime(glass ? 1500 : 1100, t + len + 0.4);
      const l = this.pan(-0.7, w), r = this.pan(0.7, w), end = t + len + 1.1;
      for (const n of notes) {
        this.osc(glass ? 'triangle' : 'sawtooth', hz(n), t, end, l, -7);
        this.osc(glass ? 'triangle' : 'sawtooth', hz(n), t, end, r, 7);
        if (glass) this.osc('sine', hz(n + 12), t, end, r, 3);
      }
      this.also(g, this.send, glass ? 0.7 : 0.35);
    }
    /** An electric piano: a sine bent by another sine. */
    keys(t, note, len, v, x) {
      const c = this.o.ctx, f = hz(note), end = t + len + 0.9;
      const g = this.env(t, 0.2 * v, 0.004, 0, len + 0.7, this.pan(x, this.duck));
      const o = this.osc('sine', f, t, end, g);
      const m = c.createGain();
      m.gain.setValueAtTime(f * 2.1 * v, t); m.gain.setTargetAtTime(f * 0.3, t, 0.2);
      this.osc('sine', f, t, end, m); m.connect(o.frequency);
      const tine = this.env(t, 0.2 * v, 0.001, 0, 0.12, g);
      this.osc('sine', f * 9.02, t, t + 0.3, tine);
      this.also(g, this.send, 0.24);
    }
    pluck(t, note, v, bright, x, wet = 0.25, cut = 6000) {
      const s = this.o.string(note, bright), b = this.o.ctx.createBufferSource();
      b.buffer = s.buffer; b.playbackRate.value = s.tune;
      const g = this.o.ctx.createGain(); g.gain.value = 0.72 * v;
      const p = this.pan(x, this.duck);
      b.connect(this.low(cut, 0.4, g)); g.connect(p); b.start(t);
      this.also(g, this.send, wet);
      return b;
    }
    blip(t, note, v, len, cut, to = this.duck) {
      const g = this.env(t, 0.17 * v, 0.003, len * 0.3, len, to), w = this.low(cut, 2.2, g);
      w.frequency.setValueAtTime(cut, t); w.frequency.setTargetAtTime(cut * 0.25, t, len * 0.4);
      this.osc('sawtooth', hz(note), t, t + len * 2 + 0.2, w, -6);
      this.osc('sawtooth', hz(note), t, t + len * 2 + 0.2, w, 6);
      return g;
    }
    lead(t, note, len, v) {
      const kind = this.song.style.lead, f = hz(note), c = this.o.ctx;
      if (kind === 'bell' || kind === 'glock') {
        const up = kind === 'glock' ? 2 : 1, tail = kind === 'glock' ? 0.7 : 1.7;
        const g = this.env(t, (kind === 'glock' ? 0.17 : 0.18) * v, 0.002, 0, tail);
        const o = this.osc('sine', f * up, t, t + tail * 2, g), m = c.createGain();
        m.gain.setValueAtTime(f * 2.2 * v, t); m.gain.setTargetAtTime(f * 0.12, t, 0.12);
        this.osc('sine', f * up * 3.5, t, t + tail * 2, m); m.connect(o.frequency);
        this.also(g, this.send, 0.5); this.also(g, this.echo, 0.3);
      } else if (kind === 'slide') {
        const b = this.pluck(t, note, 1.05 * v, 0.7, 0.25, 0.4, 3800), k = b.playbackRate.value;
        b.playbackRate.setValueAtTime(k * 0.944, t); b.playbackRate.linearRampToValueAtTime(k, t + 0.09);
      } else {
        const flute = kind === 'flute';
        const g = this.env(t, (flute ? 0.24 : 0.14) * v, flute ? 0.05 : 0.02, len, 0.25), w = this.low(flute ? 3400 : 3000, 0.8, g);
        const wave = flute ? 'triangle' : 'square', end = t + len + 0.7;
        const a = this.osc(wave, f, t, end, w, flute ? 0 : -5), sway = c.createGain();
        sway.gain.setValueAtTime(0, t); sway.gain.linearRampToValueAtTime(f * 0.006, t + 0.35);
        this.osc('sine', 5.1, t, end, sway); sway.connect(a.frequency);
        if (!flute) this.osc(wave, f, t, end, w, 6);
        this.also(g, this.send, 0.4); this.also(g, this.echo, 0.35);
      }
    }

    /* --- the arrangement --- */
    notes(chord, from = 55) {
      const { mode, root } = this.song;
      return [0, 2, 4, 6].map((k) => {
        const d = chord + k;
        let n = root + mode.scale[d % 7] + 12 * Math.floor(d / 7);
        while (n < from) n += 12;
        while (n >= from + 13) n -= 12;
        return n;
      }).sort((a, b) => a - b);
    }

    /** Everything that sounds on sixteenth number `i`, at time `t`. */
    play(i, t) {
      const { s, style, mode, root, chords, phrases, step, bars, bpm } = this.song;
      const bar = Math.floor(i / 16), k = i % 16;
      if (k % 2) t += step * (style.swing || 0) * 2;
      const round = bar % 16, chord = chords[bar % 4], left = bars - bar;
      const start = style.late ?? (bpm > 95 ? 1 : 2);      // the drums come in here
      const hush = round >= 12 && round < 14 && bar > 4;  // a breath before the next round
      const drums = bar >= start && !hush && left > 1;
      const chorus = round >= 8 && !hush;
      const v = (n) => 0.86 + luck(s, i, n) * 0.28;       // no two hits quite the same
      const notes = this.notes(chord);

      if (drums) {
        if (style.kick.includes(k)) this.kick(t, k === 0 ? 1 : 0.88);
        if (style.snare.includes(k)) this.snare(t, v(1), style.snareKind);
        if (style.snareKind !== 'rim' && round % 8 === 7 && (k === 14 || k === 15)) this.snare(t, 0.4, style.snareKind);
      }
      if (style.hat.includes(k) && (drums || !hush)) this.hat(t, v(2) * (k % 4 === 0 ? 0.75 : k % 4 === 2 ? 1 : 0.5), style.open);

      // Low end: one octave or two under the chord.
      let low = root + mode.scale[chord % 7];
      while (low >= 44) low -= 12;
      while (low < 31) low += 12;
      if (bar >= 1 || style.kick.length < 2) {
        const b = style.bass;
        if (b === 'drive' && k % 2 === 0 && !hush) this.bass(t, k === 14 && luck(s, bar, 7) > 0.5 ? low + 12 : low, step * 1.6, k % 4 === 0 ? 1 : 0.78);
        if (b === 'off' && k % 4 === 2) this.bass(t, k === 14 ? low + 12 : low, step * 1.7, 1);
        if (b === 'round' && [0, 6, 10].includes(k)) this.bass(t, k === 0 ? low : k === 6 ? low + 7 : low + (luck(s, bar, 8) > 0.5 ? 12 : 0), step * (k === 0 ? 5 : 3), k === 0 ? 1 : 0.7);
        if (b === 'deep' && k === 0) this.bass(t, low, step * 14, 1);
      }

      if (style.pad && k === 0) this.pad(t, notes, step * 16, hush ? 1.25 : 1);
      switch (style.comp) {
        case 'arp': {
          const shape = [0, 1, 2, 3, 2, 1, 3, 2];
          const g = this.blip(t, notes[shape[(i + (s % 4)) % 8]] + (chorus && k % 4 === 2 ? 12 : 0), (k % 4 === 0 ? 0.9 : 0.6) * v(3), step * 0.9, chorus ? 5200 : 2600 + (round / 8) * 1600);
          this.also(g, this.echo, 0.28);
          break;
        }
        case 'keys':
          if (k === 0 || k === 10 || (k === 7 && luck(s, bar, 4) > 0.6)) notes.forEach((n, x) => this.keys(t + x * 0.011, n, step * (k === 0 ? 7 : 4), (k === 0 ? 1 : 0.72) * v(3), x * 0.24 - 0.36));
          break;
        case 'drops':
          if (k % 4 === 0 && luck(s, i, 5) > 0.35) this.keys(t, notes[Math.floor(luck(s, i, 6) * 4)] + 12, step * 8, 0.62 * v(3), luck(s, i, 9) * 1.2 - 0.6);
          break;
        case 'nylon':
          if ([0, 3, 6, 10, 12].includes(k)) notes.forEach((n, x) => this.pluck(t + x * 0.009, n, (k === 0 ? 0.66 : 0.5) * v(3), 0.42, -0.55 + x * 0.2, 0.25, 5200));
          break;
        case 'stab':
          if ([0, 3, 6, 11, 14].includes(k)) for (const n of notes) this.also(this.blip(t, n, 0.62 * v(3), step * 1.1, chorus ? 4600 : 2300 + round * 200), this.send, 0.4);
          break;
        case 'picking': {
          const shape = [0, 2, 1, 3, 2, 1, 3, 2];
          if (k % 2 === 0) this.pluck(t, k === 0 ? notes[0] - 12 : notes[shape[k / 2]], (k === 0 ? 0.85 : 0.72) * v(3), 0.75, k % 4 ? 0.3 : -0.4, 0.26, 8000);
          else if (chorus && k % 4 === 3) this.pluck(t, notes[3], 0.4 * v(3), 0.6, -0.1, 0.22);
          break;
        }
        case 'strum':
          if (k % 2 === 0) notes.forEach((n, x) => this.pluck(t + (k % 4 ? 3 - x : x) * 0.007, n, (k % 4 === 0 ? 0.5 : 0.36) * v(3), 0.75, x * 0.36 - 0.54, 0.16, chorus ? 9000 : 6000));
          break;
        default:
      }

      // The tune: A A' B A over eight bars, then it rests now and then.
      const rests = (round >= 6 && round < 8) || round >= 14;
      if (!rests) {
        const block = Math.floor((bar % 8) / 2), phrase = phrases[block === 2 ? 1 : 0], here = (bar % 2) * 16 + k;
        phrase.forEach((n, x) => {
          if (n.step !== here) return;
          const size = mode.tune.length;
          let at = n.at + (block === 1 && x === phrase.length - 1 ? 1 : 0);
          let note = root + 24 + mode.tune[at % size] + 12 * Math.floor(at / size);
          while (note > 86) note -= 12;
          const next = phrase[x + 1]?.step ?? 32;
          this.lead(t, note, Math.min(next - n.step, 6) * step * 0.85, (chorus ? 1.05 : 0.85) * v(5));
        });
      }
    }
  }

  /* ---------------------------------------------------- the wheel's click */
  function clickBuffer(studio, soft) {
    const rate = studio.ctx.sampleRate;
    let a = 0, b = 0;
    const lo = 1 - Math.exp((-2 * Math.PI * (soft ? 1700 : 5600)) / rate), hi = 1 - Math.exp((-2 * Math.PI * (soft ? 260 : 1700)) / rate);
    const buffer = studio.buffer(soft ? 0.12 : 0.05, (t, i, d) => {
      const n = (Math.random() * 2 - 1) * Math.exp(-t / (soft ? 0.002 : 0.0011));
      a += (n - a) * lo; b += (n - b) * hi;
      d[i] = (a - b) * 1.6 + (soft ? Math.sin(2 * Math.PI * 120 * t) * Math.exp(-t / 0.018) * 0.5 : Math.sin(2 * Math.PI * 560 * t) * Math.exp(-t / 0.005) * 0.12);
    });
    const d = buffer.getChannelData(0);
    let peak = 0;
    for (const x of d) peak = Math.max(peak, Math.abs(x));
    for (let i = 0; i < d.length; i++) d[i] /= peak;
    return buffer;
  }

  /* --------------------------------------------------- what the page uses */
  let studio, tick, press, clicks, now, timer, quiet, next, origin, wanted = 0.6;
  /** iPhones: clicks obey the silent switch, a chosen song plays like music. */
  const behave = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { /* not there */ } };

  function wake() {
    if (!studio) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return null;
      behave('ambient');
      try { studio = new Studio(new Context({ latencyHint: 'interactive' })); } catch { return null; }
      tick = clickBuffer(studio, false);
      press = clickBuffer(studio, true);
      clicks = studio.ctx.createGain();
      clicks.connect(studio.ctx.destination);
      volume(wanted);
    }
    if (studio.ctx.state !== 'running') studio.ctx.resume().catch(() => {});
    return studio;
  }

  function click(kind) {
    if (!studio || studio.ctx.state !== 'running') return;
    const b = studio.ctx.createBufferSource(), g = studio.ctx.createGain();
    b.buffer = kind === 'press' ? press : tick;
    b.playbackRate.value = 0.97 + Math.random() * 0.06;
    g.gain.value = kind === 'press' ? 0.16 : 0.2;
    b.connect(g).connect(clicks);
    b.start();
  }

  function volume(x) {
    wanted = x;
    if (studio) studio.volume.gain.setTargetAtTime(x ** 1.7 * 1.25, studio.ctx.currentTime, 0.02);
  }

  function stop(fade) {
    clearInterval(timer);
    now?.end(fade);
    now = null;
  }

  /** Paused: the phone's sound belongs to other apps again. */
  function rest(leaving) {
    stop(0.05);
    clearTimeout(quiet);
    quiet = setTimeout(() => {
      if (now || !studio) return;
      behave('ambient');
      if (leaving) studio.ctx.suspend().catch(() => {});
    }, 200);
  }

  /** Plays a song from a place in it (seconds). */
  function play(track, from = 0) {
    stop();
    if (!wake()) return;
    behave('playback');
    now = new Performance(studio, track);
    const step = now.song.step, last = now.song.bars * 16;
    next = Math.ceil(from / step - 0.01);
    origin = null;
    const feed = () => {
      const c = studio.ctx;
      if (c.state !== 'running') return;                  // waits for the first touch
      if (origin === null) origin = c.currentTime + 0.06 - next * step;
      // Fell behind (the browser was busy): go on from now, never in a rush.
      if (origin + next * step < c.currentTime - 0.1) next = Math.ceil((c.currentTime + 0.05 - origin) / step);
      while (next < last && origin + next * step < c.currentTime + 0.45) { now.play(next, Math.max(c.currentTime, origin + next * step)); next += 1; }
    };
    feed();
    timer = setInterval(feed, 90);
  }

  /** For checking by ear and by numbers: a stretch of a song as samples. */
  async function render(track, from, sec, rate = 44100) {
    const ctx = new OfflineAudioContext(2, Math.ceil(sec * rate), rate), room = new Studio(ctx);
    room.volume.gain.value = 1;
    const p = new Performance(room, track), first = Math.ceil(from / p.song.step);
    for (let i = first; (i - first) * p.song.step < sec; i++) p.play(i, (i - first) * p.song.step + 0.02);
    return { song: p.song, buffer: await ctx.startRendering() };
  }

  iC.sound = { wake, click, volume, play, rest, render, state: () => studio?.ctx.state ?? 'none' };
})();

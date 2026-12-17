/**
 * Web Audio API Sound Synthesizer & Procedural Anime Duel BGM Engine
 * Includes 2-stage Dynamic Battle Music (Normal Duel & Climax 1-Heart Theme)
 * plus distinct elemental & tactical Skill Sound Effects!
 */
class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;     // SFX mute
    this.bgmMuted = false;  // BGM mute
    this.bgmPlaying = false;
    this.bgmClimax = false;
    this.bgmTheme = 'pharaoh';
    this.bgmStep = 0;
    this.bgmTimer = null;
  }

  getThemeForChar(charId = 'yugi') {
    const map = {
      yugi: 'pharaoh', marik: 'pharaoh',
      kaiba: 'cyber', duke: 'cyber',
      joey: 'duelist', mai: 'duelist',
      naruto: 'shinobi', sasuke: 'shinobi', kakashi: 'shinobi',
      goku: 'saiyan', vegeta: 'saiyan', gohan: 'saiyan',
      luffy: 'pirate', zoro: 'pirate', shanks: 'pirate',
      ash: 'pokemon', misty: 'pokemon', brock: 'pokemon',
      faker: 'esports'
    };
    return map[charId] || 'pharaoh';
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  toggleBGM() {
    this.bgmMuted = !this.bgmMuted;
    if (this.bgmMuted) {
      this.stopBGM();
    } else {
      this.startBGM(this.bgmClimax, this.bgmTheme);
    }
    return this.bgmMuted;
  }

  setClimaxMode(isClimax) {
    if (this.bgmClimax === isClimax) return;
    this.bgmClimax = isClimax;
    if (this.bgmPlaying && !this.bgmMuted) {
      this.stopBGM();
      this.startBGM(isClimax, this.bgmTheme);
    }
  }

  /**
   * Character-Specific Procedural Battle BGM Engine (v.5)
   * 8 distinct character/universe themes with Normal & 1-Heart Climax modes!
   */
  startBGM(climax = false, charOrTheme = null) {
    this.bgmClimax = climax;
    if (charOrTheme) {
      this.bgmTheme = this.getThemeForChar(charOrTheme) !== 'pharaoh' || charOrTheme === 'yugi' || charOrTheme === 'marik'
        ? this.getThemeForChar(charOrTheme)
        : charOrTheme;
    }
    if (this.bgmMuted) return;
    this.init();
    if (!this.ctx) return;

    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }

    const THEMES = {
      pharaoh: {
        bpm: 126, climaxBpm: 148, bassWave: 'sawtooth', leadWave: 'triangle', padRoots: [146.83, 155.56],
        bass: [73.42,0,73.42,73.42, 77.78,0,73.42,0, 73.42,0,92.5,0, 98,0,87.31,77.78, 73.42,0,73.42,73.42, 110,0,98,0, 116.54,0,110,0, 92.5,0,77.78,87.31],
        lead: [293.66,0,0,311.13, 369.99,0,392,0, 440,0,466.16,440, 392,0,369.99,0, 293.66,0,392,0, 440,0,523.25,0, 466.16,0,440,392, 369.99,0,311.13,0],
        climax: [587.33,0,440,587.33, 622.25,0,587.33,440, 739.99,0,783.99,0, 880,0,783.99,739.99, 587.33,0,698.46,0, 880,0,932.33,880, 783.99,0,739.99,622.25, 587.33,0,440,0]
      },
      cyber: { // Kaiba / Duke — High-tech synth arpeggio (E minor)
        bpm: 134, climaxBpm: 154, bassWave: 'sawtooth', leadWave: 'square', padRoots: [164.81, 196.0],
        bass: [82.41,82.41,0,82.41, 98,0,110,0, 82.41,82.41,0,123.47, 110,0,98,82.41, 65.41,65.41,0,65.41, 73.42,0,82.41,0, 98,0,110,0, 123.47,0,110,98],
        lead: [329.63,392,493.88,0, 659.25,0,493.88,392, 440,0,493.88,587.33, 493.88,0,392,0, 329.63,0,392,440, 493.88,0,659.25,587.33, 493.88,0,440,392, 329.63,0,0,0],
        climax: [659.25,0,783.99,659.25, 987.77,0,880,783.99, 659.25,783.99,880,987.77, 880,0,783.99,0, 523.25,0,587.33,659.25, 783.99,0,987.77,0, 880,783.99,659.25,587.33, 659.25,0,493.88,0]
      },
      duelist: { // Joey / Mai — Heroic rock-synth groove (A minor)
        bpm: 130, climaxBpm: 150, bassWave: 'sawtooth', leadWave: 'triangle', padRoots: [110, 130.81],
        bass: [110,0,110,0, 130.81,0,110,98, 87.31,0,87.31,0, 98,0,110,0, 110,0,130.81,0, 146.83,0,130.81,0, 98,0,110,0, 87.31,98,110,0],
        lead: [440,0,523.25,0, 587.33,0,659.25,587.33, 523.25,0,440,392, 440,0,0,0, 523.25,0,587.33,0, 659.25,0,783.99,0, 659.25,587.33,523.25,440, 392,0,440,0],
        climax: [880,0,783.99,659.25, 587.33,659.25,783.99,0, 880,0,1046.5,880, 783.99,0,659.25,0, 698.46,0,783.99,880, 1046.5,0,880,783.99, 659.25,0,587.33,523.25, 440,0,659.25,0]
      },
      shinobi: { // Naruto / Sasuke / Kakashi — Energetic Japanese Pentatonic (D Hirajoshi / Minor Pentatonic)
        bpm: 138, climaxBpm: 158, bassWave: 'sawtooth', leadWave: 'triangle', padRoots: [146.83, 130.81],
        bass: [73.42,0,73.42,110, 73.42,0,87.31,0, 65.41,0,65.41,98, 73.42,0,110,98, 73.42,0,73.42,110, 87.31,0,98,0, 110,0,98,87.31, 73.42,0,65.41,73.42],
        lead: [293.66,349.23,440,0, 523.25,440,349.23,293.66, 392,0,440,523.25, 587.33,0,440,0, 587.33,523.25,440,392, 349.23,0,293.66,349.23, 440,0,523.25,440, 293.66,0,0,0],
        climax: [587.33,698.46,880,0, 1046.5,880,698.46,587.33, 783.99,880,1046.5,0, 1174.66,0,880,0, 1046.5,880,783.99,698.46, 587.33,698.46,880,0, 783.99,698.46,587.33,523.25, 587.33,0,440,0]
      },
      saiyan: { // Goku / Vegeta / Gohan — High-tempo Super Saiyan Power Synth (C minor)
        bpm: 144, climaxBpm: 164, bassWave: 'sawtooth', leadWave: 'sawtooth', padRoots: [130.81, 155.56],
        bass: [65.41,65.41,65.41,0, 77.78,77.78,65.41,0, 87.31,87.31,0,98, 77.78,0,65.41,58.27, 65.41,65.41,65.41,0, 98,98,87.31,0, 77.78,0,87.31,98, 116.54,0,98,77.78],
        lead: [523.25,0,587.33,622.25, 698.46,0,622.25,587.33, 523.25,0,392,466.16, 523.25,0,0,0, 622.25,0,698.46,783.99, 932.33,0,783.99,698.46, 622.25,587.33,523.25,466.16, 523.25,0,0,0],
        climax: [1046.5,0,932.33,783.99, 698.46,783.99,932.33,1046.5, 1244.5,0,1046.5,932.33, 783.99,0,698.46,0, 932.33,0,1046.5,1174.66, 1244.5,0,1046.5,0, 932.33,783.99,698.46,622.25, 523.25,0,783.99,0]
      },
      pirate: { // Luffy / Zoro / Shanks — Grand Line Pirate Brass March (G major / E minor heroic)
        bpm: 132, climaxBpm: 152, bassWave: 'triangle', leadWave: 'sawtooth', padRoots: [196, 146.83],
        bass: [98,0,146.83,0, 98,0,123.47,146.83, 130.81,0,98,0, 146.83,0,110,146.83, 98,0,146.83,0, 130.81,0,146.83,0, 164.81,0,146.83,130.81, 146.83,0,98,0],
        lead: [392,0,493.88,587.33, 783.99,0,659.25,587.33, 523.25,0,587.33,659.25, 587.33,0,493.88,0, 392,493.88,587.33,0, 659.25,0,783.99,659.25, 587.33,0,493.88,440, 392,0,0,0],
        climax: [783.99,0,659.25,783.99, 987.77,0,880,783.99, 659.25,783.99,880,0, 783.99,0,587.33,0, 659.25,0,783.99,880, 987.77,0,1174.66,987.77, 880,783.99,659.25,587.33, 783.99,0,0,0]
      },
      pokemon: { // Ash / Misty / Brock — Classic Kanto 8-bit Chiptune Trainer Battle!
        bpm: 146, climaxBpm: 166, bassWave: 'square', leadWave: 'square', padRoots: [146.83, 174.61],
        bass: [146.83,0,146.83,174.61, 196,0,174.61,146.83, 130.81,0,130.81,164.81, 196,0,164.81,130.81, 116.54,0,116.54,146.83, 174.61,0,146.83,116.54, 130.81,0,146.83,164.81, 174.61,0,196,0],
        lead: [587.33,659.25,698.46,0, 880,0,783.99,698.46, 659.25,587.33,523.25,0, 659.25,0,783.99,0, 466.16,523.25,587.33,0, 698.46,0,659.25,587.33, 523.25,587.33,659.25,783.99, 880,0,587.33,0],
        climax: [880,987.77,1046.5,0, 1174.66,0,1046.5,880, 783.99,880,1046.5,0, 880,0,783.99,0, 698.46,783.99,880,0, 1046.5,0,987.77,880, 783.99,880,987.77,1046.5, 1174.66,0,880,0]
      },
      esports: { // Faker (T1) — Worlds Cyber-Anthem Dark Synth (F# minor)
        bpm: 136, climaxBpm: 156, bassWave: 'sawtooth', leadWave: 'sawtooth', padRoots: [185.0, 146.83],
        bass: [92.5,92.5,0,92.5, 110,0,92.5,0, 73.42,73.42,0,73.42, 82.41,0,92.5,0, 92.5,92.5,0,110, 123.47,0,110,0, 82.41,0,92.5,110, 123.47,0,110,92.5],
        lead: [369.99,0,440,0, 554.37,0,493.88,440, 369.99,0,329.63,0, 293.66,0,329.63,369.99, 440,0,493.88,0, 554.37,0,659.25,554.37, 493.88,0,440,369.99, 329.63,0,369.99,0],
        climax: [739.99,0,880,739.99, 1108.73,0,987.77,880, 739.99,0,659.25,739.99, 587.33,0,659.25,0, 880,0,987.77,1108.73, 1318.5,0,1108.73,987.77, 880,739.99,659.25,587.33, 739.99,0,0,0]
      }
    };

    const t = THEMES[this.bgmTheme] || THEMES.pharaoh;
    this.bgmPlaying = true;
    const bpm = climax ? t.climaxBpm : t.bpm;
    const sixteenthMs = (60 / bpm / 4) * 1000;

    this.bgmTimer = setInterval(() => {
      if (this.bgmMuted || !this.ctx || this.ctx.state !== 'running') return;
      const step = this.bgmStep % 32;
      const stepDur = sixteenthMs / 1000;

      const bFreq = t.bass[step];
      if (bFreq > 0) {
        this.playBGMNote(bFreq, t.bassWave, stepDur * 1.35, 0.038, 720);
      }

      const melody = this.bgmClimax ? t.climax : t.lead;
      const lFreq = melody[step];
      if (lFreq > 0) {
        this.playBGMNote(lFreq, t.leadWave, stepDur * 1.85, 0.04, 2100);
        if (this.bgmClimax && step % 4 === 0) {
          this.playBGMNote(lFreq * 0.5, 'square', stepDur * 1.5, 0.018, 1200);
        }
      }

      if (step === 0 || step === 16) {
        const root = step === 0 ? t.padRoots[0] : t.padRoots[1];
        this.playBGMNote(root, 'sine', stepDur * 14, 0.028, 900);
        this.playBGMNote(root * 1.5, 'sine', stepDur * 14, 0.022, 900);
      }

      if (step % 8 === 0 || (this.bgmClimax && step % 8 === 6)) {
        this.playBGMKick();
      }
      if (step % 8 === 4) {
        this.playBGMSnare(0.03);
      } else if (step % 2 === 1) {
        this.playBGMSnare(0.01, 5200);
      }

      this.bgmStep++;
    }, sixteenthMs);
  }

  stopBGM() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  playBGMNote(freq, type, duration, vol, filterCutoff = 1600) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterCutoff, now);

    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playBGMKick() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.11);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playBGMSnare(vol = 0.03, freq = 2200) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.07);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.setValueAtTime(freq, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.07);
    src.connect(flt);
    flt.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  }

  // ======================== CORE SFX PRIMITIVES ========================
  playTone(freq, type = 'sine', duration = 0.15, vol = 0.18, slideTo = null, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration = 0.12, vol = 0.15, filterFreq = 1200, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  click() {
    this.playTone(620, 'triangle', 0.06, 0.1, 880);
  }

  wheelTick(pitchOffset = 0) {
    this.playTone(820 + pitchOffset, 'triangle', 0.038, 0.11, 520);
  }

  wheelJackpot() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.playTone(f, 'triangle', 0.28, 0.2, f * 1.02, idx * 0.075);
    });
  }

  turnStart(isMyTurn = true) {
    if (isMyTurn) {
      this.playTone(587.33, 'triangle', 0.14, 0.16, 783.99, 0);
      this.playTone(880.00, 'sine', 0.24, 0.18, 1046.5, 0.09);
    } else {
      this.playTone(440.00, 'triangle', 0.14, 0.11, 349.23, 0);
    }
  }

  aiHint() {
    this.playTone(659.25, 'sine', 0.11, 0.14, 880, 0);
    this.playTone(987.77, 'triangle', 0.18, 0.15, 1174.66, 0.07);
  }

  diceRoll() {
    for (let i = 0; i < 7; i++) {
      const d = i * 0.085;
      this.playNoise(0.045, 0.14, 1800 + (i % 3) * 500, d);
      this.playTone(260 + i * 45, 'triangle', 0.05, 0.08, 180, d);
    }
  }

  diceLock(isSummon = false) {
    if (isSummon) {
      this.playTone(523.25, 'sine', 0.22, 0.2, 783.99, 0);
      this.playTone(783.99, 'triangle', 0.35, 0.22, 1046.5, 0.12);
    } else {
      this.playTone(380, 'triangle', 0.12, 0.14, 480, 0);
    }
  }

  dimensionUnfold() {
    const notes = [392, 493.88, 587.33, 783.99, 987.77, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, 'triangle', 0.22, 0.16, n * 1.02, idx * 0.055);
    });
  }

  /**
   * Unique Procedural Entry Cry for Every Individual Monster (v.5)
   * Deterministically seeded by monster.id + tribe + level + universe + flying!
   */
  playMonsterCry(monster) {
    if (this.muted || !monster) return;
    this.init();
    if (!this.ctx) return;

    // Deterministic per-monster hash so each of the 130 monsters has its own signature voice!
    let hash = 2166136261;
    const key = String(monster.id || 'mon');
    for (let i = 0; i < key.length; i++) {
      hash ^= key.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const u0 = ((hash >>> 0) % 1000) / 1000;
    const u1 = (((hash >>> 10) & 1023) / 1023);
    const u2 = (((hash >>> 20) & 1023) / 1023);

    const lv = Number(monster.level) || 1;
    const tribe = String(monster.tribe || '');
    const uni = String(monster.universe || '');

    // Wing flap whoosh for flying monsters
    if (monster.flying) {
      this.playNoise(0.18, 0.14, 1500 + u0 * 900, 0.02);
    }

    if (uni === 'pokemon') {
      // Classic melodic creature cry (unique 3-note pitch envelope per Pokémon!)
      const base = lv === 4 ? 190 + u0 * 90 : (lv === 3 ? 280 + u0 * 140 : (lv === 2 ? 360 + u0 * 180 : 540 + u0 * 320));
      const wave = lv >= 3 ? 'sawtooth' : 'square';
      this.playTone(base, wave, 0.11, 0.15, base * (1.2 + u1 * 0.45), 0.08);
      this.playTone(base * (1.35 + u1 * 0.3), wave, 0.13, 0.16, base * (0.72 + u2 * 0.35), 0.17);
      this.playTone(base * (0.9 + u2 * 0.4), 'triangle', 0.18, 0.15, base * (1.15 - u0 * 0.25), 0.27);
      return;
    }

    if (tribe.includes('Rồng') || tribe.includes('Vĩ Thú')) {
      // Deep resonant dragon / tailed-beast roar
      const roarRoot = 105 + (4 - lv) * 28 + u0 * 65;
      this.playNoise(0.32, 0.2, 520 + u1 * 480, 0.08);
      this.playTone(roarRoot * 1.6, 'sawtooth', 0.22, 0.18, roarRoot * 0.72, 0.08);
      this.playTone(roarRoot, 'sawtooth', 0.3, 0.2, roarRoot * (0.55 + u2 * 0.2), 0.16);
      return;
    }

    if (tribe.includes('Phù Thủy') || tribe.includes('Huyết Kế')) {
      // Mystical arcane harmonic chime
      const root = 330 + u0 * 240;
      const ratios = [1, 1.2 + u1 * 0.15, 1.5 + u2 * 0.25];
      ratios.forEach((r, idx) => {
        this.playTone(root * r, idx === 0 ? 'sine' : 'triangle', 0.2, 0.14, root * r * 1.08, 0.09 + idx * 0.065);
      });
      return;
    }

    if (tribe.includes('Ác Quỷ')) {
      // Eerie dark screech / shadow pulse
      const root = 220 + u0 * 180;
      this.playTone(root * 1.4, 'sawtooth', 0.18, 0.15, root * 0.65, 0.08);
      this.playTone(root * 1.48, 'square', 0.2, 0.12, root * 0.58, 0.14);
      this.playNoise(0.2, 0.14, 1800 + u2 * 900, 0.1);
      return;
    }

    // Chiến Binh / Nhẫn Giả / Thông Linh — crisp battle entrance (blade draw + heroic call)
    const root = 250 + (4 - lv) * 45 + u0 * 160;
    this.playNoise(0.12, 0.16, 2600 + u1 * 1200, 0.08);
    this.playTone(root, 'triangle', 0.14, 0.16, root * (1.25 + u2 * 0.35), 0.09);
    this.playTone(root * (1.45 + u1 * 0.2), 'sawtooth', 0.18, 0.14, root * (1.1 + u0 * 0.2), 0.19);
  }

  step() {
    this.playTone(210, 'sine', 0.08, 0.12, 140);
  }

  swordSlash() {
    this.playNoise(0.18, 0.26, 2400, 0);
    this.playTone(760, 'sawtooth', 0.16, 0.18, 120, 0.02);
  }

  shieldBlock() {
    this.playTone(880, 'square', 0.08, 0.15, 620, 0);
    this.playTone(1320, 'triangle', 0.25, 0.19, 880, 0.04);
  }

  trapTrigger() {
    this.playNoise(0.16, 0.2, 1500, 0);
    this.playTone(680, 'sawtooth', 0.12, 0.18, 220, 0.02);
    this.playTone(520, 'sawtooth', 0.18, 0.18, 140, 0.12);
  }

  explosion() {
    this.playNoise(0.42, 0.3, 420, 0);
    this.playTone(150, 'sawtooth', 0.38, 0.24, 38, 0);
  }

  heartDamage() {
    this.playNoise(0.35, 0.3, 600, 0);
    this.playTone(320, 'sawtooth', 0.32, 0.25, 80, 0);
    this.playTone(240, 'square', 0.36, 0.2, 60, 0.12);
  }

  burnTick(isPoison = false) {
    if (isPoison) {
      this.playTone(320, 'sine', 0.14, 0.16, 540, 0);
      this.playTone(460, 'sine', 0.14, 0.14, 240, 0.09);
      this.playNoise(0.18, 0.14, 1400, 0.04);
    } else {
      this.playNoise(0.26, 0.22, 900, 0);
      this.playTone(260, 'sawtooth', 0.22, 0.16, 110, 0.02);
    }
  }

  koFall() {
    this.playTone(220, 'sawtooth', 0.34, 0.22, 55, 0);
    this.playNoise(0.24, 0.22, 520, 0.08);
    this.playTone(110, 'triangle', 0.28, 0.2, 42, 0.18);
  }

  /**
   * Dedicated Elemental, Signature & Tactical Skill Sound Effects (v.5)!
   */
  playSkillSFX(fxStyle = 'DARK_MAGIC', skillName = '') {
    const nameLower = String(skillName || '').toLowerCase();
    // Signature sub-variations for iconic skills!
    if (nameLower.includes('kamehameha') || nameLower.includes('hyper beam') || nameLower.includes('solar beam')) {
      this.playTone(260, 'sine', 0.32, 0.18, 1240, 0);
      this.playTone(520, 'triangle', 0.26, 0.16, 1860, 0.12);
      this.playTone(960, 'sawtooth', 0.46, 0.24, 160, 0.28);
      this.playNoise(0.48, 0.28, 1400, 0.28);
      return;
    }
    if (nameLower.includes('sét') || nameLower.includes('vôn') || nameLower.includes('thunder') || nameLower.includes('raikiri') || nameLower.includes('chidori')) {
      for (let i = 0; i < 7; i++) {
        this.playTone(1350 + (i % 3) * 620, 'sawtooth', 0.055, 0.16, 480, i * 0.048);
        this.playNoise(0.05, 0.18, 4200, i * 0.048);
      }
      this.playTone(240, 'square', 0.3, 0.22, 60, 0.32);
      return;
    }
    if (nameLower.includes('kiếm') || nameLower.includes('chém') || nameLower.includes('trảm') || nameLower.includes('kamusari')) {
      this.playNoise(0.16, 0.28, 3200, 0);
      this.playTone(980, 'sawtooth', 0.14, 0.2, 220, 0.02);
      this.playNoise(0.18, 0.24, 2400, 0.14);
      this.playTone(1240, 'sawtooth', 0.22, 0.22, 160, 0.15);
      return;
    }

    switch (fxStyle) {
      case 'LIGHTNING':
        for (let i = 0; i < 6; i++) {
          this.playTone(1400 + (i % 2) * 700, 'sawtooth', 0.065, 0.16, 520, i * 0.055);
          this.playNoise(0.06, 0.18, 3600, i * 0.055);
        }
        this.playTone(280, 'square', 0.28, 0.2, 70, 0.32);
        break;

      case 'FIRE':
        this.playTone(280, 'sawtooth', 0.35, 0.18, 95, 0);
        this.playNoise(0.45, 0.26, 750, 0.04);
        this.playNoise(0.32, 0.2, 1600, 0.15);
        this.playTone(160, 'triangle', 0.28, 0.2, 58, 0.24);
        break;

      case 'WIND_SPIRAL':
        this.playTone(320, 'sine', 0.28, 0.18, 1280, 0);
        this.playTone(480, 'triangle', 0.3, 0.16, 1760, 0.08);
        this.playNoise(0.35, 0.22, 2800, 0.12);
        this.playTone(210, 'sawtooth', 0.28, 0.24, 65, 0.34);
        break;

      case 'LIGHT_BEAM':
        this.playTone(440, 'sine', 0.25, 0.18, 1760, 0);
        this.playTone(880, 'triangle', 0.48, 0.24, 220, 0.22);
        this.playNoise(0.45, 0.28, 1200, 0.22);
        break;

      case 'TELEPORT':
        this.playTone(980, 'sine', 0.14, 0.18, 280, 0);
        this.playTone(320, 'triangle', 0.22, 0.2, 1480, 0.13);
        this.playNoise(0.12, 0.14, 3400, 0.08);
        break;

      case 'BUFF':
        [440, 554.37, 659.25, 880, 1108.73].forEach((f, idx) => {
          this.playTone(f, 'triangle', 0.18, 0.17, f * 1.04, idx * 0.055);
        });
        break;

      case 'WATER':
        this.playNoise(0.34, 0.24, 1600, 0);
        this.playTone(680, 'sine', 0.18, 0.16, 260, 0.03);
        this.playTone(420, 'sine', 0.16, 0.15, 760, 0.14);
        this.playNoise(0.24, 0.2, 2600, 0.18);
        break;

      case 'DARK_MAGIC':
      default:
        this.playTone(220, 'sawtooth', 0.25, 0.16, 660, 0);
        this.playTone(233.08, 'sawtooth', 0.25, 0.12, 622.25, 0.03);
        this.playTone(554.37, 'triangle', 0.38, 0.2, 140, 0.16);
        this.playNoise(0.32, 0.2, 1800, 0.16);
        break;
    }
  }

  magicCast() {
    this.playSkillSFX('DARK_MAGIC');
  }

  victory() {
    this.stopBGM();
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, i) => {
      this.playTone(f, 'triangle', 0.45, 0.22, null, i * 0.11);
    });
    this.playTone(1318.5, 'sine', 0.75, 0.24, null, 0.48);
  }

  defeat() {
    this.stopBGM();
    const notes = [392, 369.99, 349.23, 293.66];
    notes.forEach((f, i) => {
      this.playTone(f, 'sawtooth', 0.38, 0.16, f * 0.96, i * 0.18);
    });
  }
}

window.SFX = new SoundManager();

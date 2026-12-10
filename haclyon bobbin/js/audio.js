window.Tidepool = window.Tidepool || {};

window.Tidepool.AudioSystem = class AudioSystem {
  constructor() {
    this.context = null;
    this.musicBus = null;
    this.effectsBus = null;
    this.musicEnabled = true;
    this.effectsEnabled = true;
    this.scene = "menu";
    this.musicScheduler = null;
    this.musicScene = null;
    this.nextNoteTime = 0;
    this.noteIndex = 0;
    this.ambienceStarted = false;
  }

  setPreferences(preferences) {
    this.musicEnabled = Boolean(preferences.musicEnabled);
    this.effectsEnabled = Boolean(preferences.effectsEnabled);
  }

  ensureContext() {
    if (this.context) {
      return;
    }

    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      throw new Error("This browser does not support the Web Audio API.");
    }

    this.context = new AudioContextConstructor();
    this.musicBus = this.context.createGain();
    this.effectsBus = this.context.createGain();
    this.musicBus.gain.value = this.musicEnabled ? 0.3 : 0;
    this.effectsBus.gain.value = this.effectsEnabled ? 0.7 : 0;
    this.musicBus.connect(this.context.destination);
    this.effectsBus.connect(this.context.destination);
    this.createOceanAmbience();
  }

  unlock(scene = this.scene) {
    this.scene = scene;
    this.ensureContext();
    const resumeResult = this.context.resume();
    if (resumeResult && typeof resumeResult.catch === "function") {
      resumeResult
        .then(() => this.applyMusicState())
        .catch((error) => console.error("Could not resume game audio.", error));
    }
    this.applyMusicState();
  }

  createOceanAmbience() {
    const buffer = this.context.createBuffer(
      1,
      this.context.sampleRate * 5,
      this.context.sampleRate
    );
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) {
      samples[index] = Math.random() * 2 - 1;
    }

    const surf = this.context.createBufferSource();
    const lowPass = this.context.createBiquadFilter();
    const surfGain = this.context.createGain();
    const swell = this.context.createOscillator();
    const swellDepth = this.context.createGain();
    surf.buffer = buffer;
    surf.loop = true;
    lowPass.type = "lowpass";
    lowPass.frequency.value = 520;
    surfGain.gain.value = 0.028;
    swell.type = "sine";
    swell.frequency.value = 0.075;
    swellDepth.gain.value = 0.018;
    surf.connect(lowPass);
    lowPass.connect(surfGain);
    surfGain.connect(this.musicBus);
    swell.connect(swellDepth);
    swellDepth.connect(surfGain.gain);
    surf.start();
    swell.start();

    const breeze = this.context.createBufferSource();
    const highPass = this.context.createBiquadFilter();
    const breezeGain = this.context.createGain();
    breeze.buffer = buffer;
    breeze.loop = true;
    highPass.type = "bandpass";
    highPass.frequency.value = 1500;
    highPass.Q.value = 0.45;
    breezeGain.gain.value = 0.004;
    breeze.connect(highPass);
    highPass.connect(breezeGain);
    breezeGain.connect(this.musicBus);
    breeze.start();
    this.ambienceStarted = true;
  }

  setScene(scene) {
    this.scene = scene;
    if (this.context && this.context.state === "running" && this.musicEnabled) {
      this.startMusic();
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (this.context) {
      this.applyMusicState();
    }
  }

  setEffectsEnabled(enabled) {
    this.effectsEnabled = Boolean(enabled);
    if (this.context) {
      this.effectsBus.gain.setTargetAtTime(
        this.effectsEnabled ? 0.7 : 0,
        this.context.currentTime,
        0.08
      );
    }
  }

  applyMusicState() {
    this.musicBus.gain.setTargetAtTime(
      this.musicEnabled ? 0.3 : 0,
      this.context.currentTime,
      0.45
    );
    if (this.musicEnabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  startMusic() {
    if (this.musicScheduler !== null && this.musicScene === this.scene) {
      return;
    }
    this.stopMusic();
    this.musicScene = this.scene;
    const sequence = this.scene === "gameplay"
      ? [196, 246.94, 293.66, 392, 329.63, 293.66, 246.94, 220]
      : [261.63, 329.63, 392, 493.88, 392, 329.63, 293.66, 349.23];
    this.noteIndex = 0;
    this.nextNoteTime = this.context.currentTime + 0.08;
    const schedule = () => {
      while (this.nextNoteTime < this.context.currentTime + 0.25) {
        const frequency = sequence[this.noteIndex % sequence.length];
        this.playTone(frequency, this.nextNoteTime, 0.52, 0.035, this.musicBus);
        if (this.noteIndex % 4 === 0) {
          this.playTone(frequency / 2, this.nextNoteTime, 1.15, 0.016, this.musicBus);
        }
        this.noteIndex += 1;
        this.nextNoteTime += 0.68;
      }
    };
    schedule();
    this.musicScheduler = window.setInterval(schedule, 100);
  }

  stopMusic() {
    if (this.musicScheduler !== null) {
      window.clearInterval(this.musicScheduler);
      this.musicScheduler = null;
    }
    this.musicScene = null;
  }

  playTone(frequency, startTime, duration, volume, destination, endFrequency = frequency) {
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, startTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(1, endFrequency),
      startTime + duration
    );
    envelope.gain.setValueAtTime(0.0001, startTime);
    envelope.gain.exponentialRampToValueAtTime(volume, startTime + 0.025);
    envelope.gain.setValueAtTime(volume, startTime + duration * 0.55);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    oscillator.connect(envelope);
    envelope.connect(destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.01);
  }

  playEffect(notes) {
    if (!this.effectsEnabled || !this.context || this.context.state === "closed") {
      return;
    }
    const startTime = this.context.currentTime;
    notes.forEach((note) => {
      this.playTone(
        note.frequency,
        startTime + note.delay,
        note.duration,
        note.volume,
        this.effectsBus,
        note.endFrequency || note.frequency
      );
    });
  }

  playButton() {
    this.playEffect([
      { frequency: 520, endFrequency: 430, duration: 0.07, volume: 0.035, delay: 0 }
    ]);
  }

  playJump() {
    this.playEffect([
      { frequency: 310, endFrequency: 560, duration: 0.17, volume: 0.075, delay: 0 }
    ]);
  }

  playPickup() {
    this.playEffect([
      { frequency: 660, duration: 0.18, volume: 0.07, delay: 0 },
      { frequency: 880, duration: 0.23, volume: 0.065, delay: 0.09 }
    ]);
  }

  playWind() {
    this.playEffect([
      { frequency: 290, endFrequency: 430, duration: 0.16, volume: 0.045, delay: 0 }
    ]);
  }

  playCompletion() {
    this.playEffect([
      { frequency: 523.25, duration: 0.36, volume: 0.07, delay: 0 },
      { frequency: 659.25, duration: 0.42, volume: 0.07, delay: 0.12 },
      { frequency: 783.99, duration: 0.56, volume: 0.075, delay: 0.24 },
      { frequency: 1046.5, duration: 0.72, volume: 0.06, delay: 0.4 }
    ]);
  }
};

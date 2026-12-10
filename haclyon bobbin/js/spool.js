window.Tidepool = window.Tidepool || {};

window.Tidepool.SpoolMeter = class SpoolMeter {
  constructor(settings) {
    this.reset(settings);
  }

  reset(settings) {
    this.settings = { ...settings };
    this.energy = Math.min(settings.startingEnergy, settings.energyCapacity);
    this.temperature = settings.initialTemperature;
    this.overheated = false;
    this.elapsedSeconds = 0;
    this.lastWindTime = -Infinity;
  }

  update(deltaSeconds, winding) {
    this.elapsedSeconds += deltaSeconds;

    if (this.overheated) {
      this.temperature = Math.max(
        this.settings.initialTemperature,
        this.temperature - this.settings.coolPerSecond * deltaSeconds
      );
      if (this.temperature <= this.settings.recoveryTemperature) {
        this.overheated = false;
      }
    } else if (winding && this.energy > 0) {
      this.temperature = Math.min(
        this.settings.maxTemperature,
        this.temperature + this.settings.heatPerSecond * deltaSeconds
      );
      if (this.temperature >= this.settings.overheatThreshold) {
        this.overheated = true;
      }
    } else {
      this.temperature = Math.max(
        this.settings.initialTemperature,
        this.temperature - this.settings.coolPerSecond * deltaSeconds
      );
    }

    return this.getStatus();
  }

  canWind() {
    return this.energy > 0
      && !this.overheated
      && this.elapsedSeconds - this.lastWindTime >= this.settings.windInterval;
  }

  restoreEnergy(amount) {
    if (!Number.isFinite(amount) || amount <= 0) {
      return 0;
    }

    const previousEnergy = this.energy;
    this.energy = Math.min(
      this.settings.energyCapacity,
      this.energy + amount
    );
    return this.energy - previousEnergy;
  }

  consumeWind() {
    if (this.energy <= 0) {
      return { gameOver: true };
    }
    if (this.overheated) {
      return { overheated: true };
    }
    if (this.elapsedSeconds - this.lastWindTime < this.settings.windInterval) {
      return { rateLimited: true };
    }

    this.lastWindTime = this.elapsedSeconds;
    this.energy = Math.max(0, this.energy - this.settings.energyPerWind);
    this.temperature = Math.min(
      this.settings.maxTemperature,
      this.temperature + this.settings.heatPerWind
    );
    if (this.temperature >= this.settings.overheatThreshold) {
      this.overheated = true;
    }

    return {
      accepted: true,
      gameOver: this.energy <= 0,
      overheated: this.overheated
    };
  }

  getStatus() {
    return {
      energy: this.energy,
      energyCapacity: this.settings.energyCapacity,
      temperature: this.temperature,
      maxTemperature: this.settings.maxTemperature,
      overheated: this.overheated,
      settings: this.settings
    };
  }
};

window.Tidepool = window.Tidepool || {};

function isStandingOnPlatform(player, platform) {
  const playerLeft = player.x - player.width / 2;
  const playerRight = player.x + player.width / 2;
  return player.grounded
    && Math.abs(player.groundY - platform.y) < 0.01
    && playerRight > platform.x
    && playerLeft < platform.x + platform.width;
}

window.Tidepool.PlatformSystem = class PlatformSystem {
  constructor() {
    this.level = null;
    this.platforms = [];
  }

  reset(level) {
    this.level = level;
    this.platforms = level.platforms
      .filter((platform) => Number.isFinite(platform.disappearsAfter))
      .map((platform) => {
        platform.active = true;
        platform.disappearPhase = "ready";
        return {
          platform,
          phase: "ready",
          elapsed: 0
        };
      });
    this.syncColliders();
  }

  syncColliders() {
    if (!this.level) {
      return;
    }

    this.level.colliders = [
      ...this.level.platforms.filter((platform) => platform.active !== false),
      ...this.level.obstacles
    ];
  }

  update(deltaSeconds, player) {
    if (!this.level || this.platforms.length === 0) {
      return;
    }

    let colliderStateChanged = false;
    for (const state of this.platforms) {
      const { platform } = state;
      if (state.phase === "ready" && isStandingOnPlatform(player, platform)) {
        state.phase = "countdown";
        state.elapsed = 0;
        platform.disappearPhase = state.phase;
      }

      if (state.phase === "countdown" || state.phase === "warning") {
        state.elapsed += deltaSeconds;
        const warningDuration = Math.max(
          0,
          Math.min(platform.warningDuration || 0, platform.disappearsAfter)
        );
        if (state.elapsed >= platform.disappearsAfter) {
          state.phase = "hidden";
          state.elapsed = 0;
          if (isStandingOnPlatform(player, platform)) {
            player.grounded = false;
            player.velocityY = Math.max(0, player.velocityY);
          }
          platform.active = false;
          platform.disappearPhase = state.phase;
          colliderStateChanged = true;
        } else {
          state.phase = state.elapsed >= platform.disappearsAfter - warningDuration
            ? "warning"
            : "countdown";
          platform.disappearPhase = state.phase;
        }
      } else if (state.phase === "hidden") {
        state.elapsed += deltaSeconds;
        if (state.elapsed >= (platform.respawnAfter || 3)) {
          state.phase = "ready";
          state.elapsed = 0;
          platform.active = true;
          platform.disappearPhase = state.phase;
          colliderStateChanged = true;
        }
      }
    }

    if (colliderStateChanged) {
      this.syncColliders();
    }
  }
};

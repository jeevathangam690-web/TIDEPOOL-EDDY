window.Tidepool = window.Tidepool || {};

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function circleOverlapsPlayer(player, circle) {
  const bounds = window.Tidepool.Physics.getBodyBounds(player);
  const closestX = clamp(circle.x, bounds.left, bounds.right);
  const closestY = clamp(circle.y, bounds.top, bounds.bottom);
  const distanceX = circle.x - closestX;
  const distanceY = circle.y - closestY;
  return distanceX * distanceX + distanceY * distanceY
    <= circle.radius * circle.radius;
}

function advanceHazard(hazard, deltaSeconds) {
  advanceBoundedAxis(hazard, deltaSeconds, "x", "minX", "maxX", "direction", hazard.speed);
}

function advanceBoundedAxis(hazard, deltaSeconds, axis, minimum, maximum, direction, speed) {
  const next = hazard[axis] + speed * hazard[direction] * deltaSeconds;
  if (next < hazard[minimum]) {
    hazard[axis] = hazard[minimum] + (hazard[minimum] - next);
    hazard[direction] = 1;
  } else if (next > hazard[maximum]) {
    hazard[axis] = hazard[maximum] - (next - hazard[maximum]);
    hazard[direction] = -1;
  } else {
    hazard[axis] = next;
  }
}

function advanceChangingEddy(eddy, deltaSeconds) {
  if (!eddy.movementModes || eddy.movementModes.length === 0) {
    advanceHazard(eddy, deltaSeconds);
    return;
  }

  eddy.modeElapsed += deltaSeconds;
  while (eddy.modeElapsed >= eddy.movementModes[eddy.modeIndex].duration) {
    eddy.modeElapsed -= eddy.movementModes[eddy.modeIndex].duration;
    eddy.modeIndex = (eddy.modeIndex + 1) % eddy.movementModes.length;
  }

  const mode = eddy.movementModes[eddy.modeIndex];
  if (mode.xSpeed > 0) {
    advanceBoundedAxis(eddy, deltaSeconds, "x", "minX", "maxX", "directionX", mode.xSpeed);
  }
  if (mode.ySpeed > 0) {
    advanceBoundedAxis(eddy, deltaSeconds, "y", "minY", "maxY", "directionY", mode.ySpeed);
  }
}

window.Tidepool.TideSystem = class TideSystem {
  constructor() {
    this.level = null;
    this.currents = [];
    this.eddies = [];
    this.spools = [];
    this.effects = [];
    this.collisionCooldown = 0;
  }

  reset(level) {
    this.level = level;
    this.effects = [];
    this.collisionCooldown = 0;
    this.currents = level.tide.currents.map((current) => {
      const halfWidth = current.width / 2;
      const minX = Math.max(level.bounds.left + halfWidth, current.minX);
      const maxX = Math.min(level.bounds.right - halfWidth, current.maxX);
      return {
        ...current,
        x: clamp(current.x, minX, maxX),
        minX,
        maxX,
        speed: level.tide.settings.currentSpeed
      };
    });
    this.eddies = level.tide.eddies.map((eddy) => {
      const minX = Math.max(level.bounds.left + eddy.radius, eddy.minX);
      const maxX = Math.min(level.bounds.right - eddy.radius, eddy.maxX);
      const movementModes = eddy.movementModes
        ? eddy.movementModes.map((mode) => ({ ...mode }))
        : null;
      const minY = Math.max(level.bounds.top + eddy.radius, eddy.minY);
      const maxY = Math.min(level.bounds.bottom - eddy.radius, eddy.maxY);
      return {
        ...eddy,
        x: clamp(eddy.x, minX, maxX),
        minX,
        maxX,
        ...(movementModes ? {
          y: clamp(eddy.y, minY, maxY),
          minY,
          maxY,
          movementModes,
          modeIndex: 0,
          modeElapsed: 0,
          directionX: eddy.direction || 1,
          directionY: 1
        } : {
          speed: level.tide.settings.eddySpeed
        })
      };
    });
    this.spools = level.tide.spools.map((spool) => ({
      ...spool,
      active: true,
      pickupElapsed: 0
    }));
  }

  update(deltaSeconds, player, bobbinSystem) {
    if (!this.level) {
      return [];
    }

    this.collisionCooldown = Math.max(0, this.collisionCooldown - deltaSeconds);
    this.currents.forEach((current) => advanceHazard(current, deltaSeconds));
    this.eddies.forEach((eddy) => advanceChangingEddy(eddy, deltaSeconds));
    this.effects.forEach((effect) => {
      effect.elapsed += deltaSeconds;
    });
    this.effects = this.effects.filter((effect) => effect.elapsed < effect.duration);
    this.spools.forEach((spool) => {
      if (!spool.active && spool.pickupElapsed < 0.72) {
        spool.pickupElapsed += deltaSeconds;
      }
    });

    const events = [];
    if (this.collisionCooldown === 0) {
      const hazard = [...this.currents, ...this.eddies].find((item) => {
        if (item.width) {
          return window.Tidepool.Physics.overlaps(
            window.Tidepool.Physics.getBodyBounds(player),
            {
              x: item.x - item.width / 2,
              y: item.y - item.height / 2,
              width: item.width,
              height: item.height
            }
          );
        }
        return circleOverlapsPlayer(player, item);
      });

      if (hazard) {
        const direction = player.x < hazard.x ? -1 : 1;
        player.velocityX = direction * 250;
        if (player.grounded || player.velocityY > 0) {
          player.velocityY = -220;
          player.grounded = false;
        }
        player.hitFlashTime = 0.5;
        this.collisionCooldown = 0.85;
        this.effects.push({
          type: "splash",
          x: player.x,
          y: player.y - player.height * 0.48,
          elapsed: 0,
          duration: 0.58
        });
        events.push({
          type: "collision",
          obstacle: hazard.id
        });
      }
    }

    for (const spool of this.spools) {
      if (!spool.active || !circleOverlapsPlayer(player, spool)) {
        continue;
      }

      const energyRestored = bobbinSystem.restoreEnergy(spool.energyAmount);
      if (energyRestored <= 0) {
        continue;
      }

      spool.active = false;
      spool.pickupElapsed = 0;
      this.effects.push({
        type: "pickup",
        x: spool.x,
        y: spool.y,
        elapsed: 0,
        duration: 0.72
      });
      events.push({
        type: "pickup",
        energyRestored
      });
    }

    return events;
  }

  drawCurrent(context, current, timeSeconds) {
    const moonlit = this.level && this.level.theme === "moonlit-pools";
    context.save();
    context.translate(current.x, current.y);
    context.globalAlpha = 0.83;
    if (moonlit) {
      const glow = context.createRadialGradient(
        0,
        0,
        2,
        0,
        0,
        current.width * 0.72
      );
      glow.addColorStop(0, "rgb(141 151 255 / 27%)");
      glow.addColorStop(1, "rgb(141 151 255 / 0%)");
      context.fillStyle = glow;
      context.beginPath();
      context.ellipse(
        0,
        0,
        current.width * 0.72,
        current.height * 1.8,
        0,
        0,
        Math.PI * 2
      );
      context.fill();
    }

    const water = context.createLinearGradient(
      0,
      -current.height / 2,
      0,
      current.height / 2
    );
    water.addColorStop(
      0,
      moonlit ? "rgb(168 176 255 / 18%)" : "rgb(165 242 219 / 14%)"
    );
    water.addColorStop(
      0.5,
      moonlit ? "rgb(130 125 233 / 53%)" : "rgb(92 211 198 / 48%)"
    );
    water.addColorStop(
      1,
      moonlit ? "rgb(77 98 197 / 19%)" : "rgb(35 148 169 / 14%)"
    );
    context.fillStyle = water;
    context.beginPath();
    context.ellipse(
      0,
      0,
      current.width / 2,
      current.height / 2,
      0,
      0,
      Math.PI * 2
    );
    context.fill();

    context.lineCap = "round";
    for (let row = -1; row <= 1; row += 1) {
      const offset = Math.sin(timeSeconds * 3 + row) * 2;
      context.beginPath();
      context.moveTo(-current.width * 0.38, row * 6 + offset);
      context.quadraticCurveTo(
        0,
        row * 6 - 4 - offset,
        current.width * 0.38,
        row * 6 + offset
      );
      context.strokeStyle = moonlit
        ? "rgb(229 231 255 / 82%)"
        : "rgb(224 255 237 / 68%)";
      context.lineWidth = row === 0 ? 2 : 1;
      context.stroke();
    }
    context.restore();
  }

  drawEddy(context, eddy, timeSeconds) {
    const rotation = timeSeconds * 1.8 * (eddy.direction || 1);
    const moonlit = this.level
      && ["moonlit-pools", "the-final-eddy"].includes(this.level.theme);
    const finalEddy = Boolean(eddy.movementModes);
    const radius = eddy.radius;
    context.save();
    context.translate(eddy.x, eddy.y);
    if (moonlit) {
      const glow = context.createRadialGradient(0, 0, 3, 0, 0, radius * 2.2);
      glow.addColorStop(
        0,
        finalEddy ? "rgb(255 151 126 / 52%)" : "rgb(145 135 255 / 35%)"
      );
      glow.addColorStop(
        1,
        finalEddy ? "rgb(125 129 255 / 0%)" : "rgb(103 121 244 / 0%)"
      );
      context.fillStyle = glow;
      context.beginPath();
      context.arc(0, 0, radius * 2.2, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = moonlit
      ? finalEddy ? "rgb(50 48 109 / 62%)" : "rgb(91 95 186 / 31%)"
      : "rgb(54 184 184 / 20%)";
    context.beginPath();
    context.arc(0, 0, radius, 0, Math.PI * 2);
    context.fill();

    for (let ring = 0; ring < (finalEddy ? 5 : 3); ring += 1) {
      const ringRadius = radius * (finalEddy ? 0.28 + ring * 0.15 : 0.38 + ring * 0.19);
      const start = rotation + ring * 1.7;
      context.beginPath();
      context.arc(0, 0, ringRadius, start, start + Math.PI * 1.45);
      context.strokeStyle = ring === 2
        ? moonlit ? "rgb(255 224 220 / 96%)" : "rgb(238 235 255 / 92%)"
        : moonlit ? "rgb(174 168 255 / 86%)" : "rgb(117 228 214 / 74%)";
      context.lineWidth = finalEddy ? (ring === 2 ? 3 : 2) : ring === 2 ? 2 : 1.5;
      context.lineCap = "round";
      context.stroke();
    }
    context.fillStyle = moonlit
      ? "rgb(242 239 255 / 96%)"
      : "rgb(222 255 238 / 90%)";
    context.beginPath();
    context.arc(0, 0, (finalEddy ? 5 : 2.5) + Math.sin(timeSeconds * 4) * 0.8, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  drawSpool(context, spool, timeSeconds) {
    const progress = Math.min(spool.pickupElapsed / 0.72, 1);
    const moonlit = this.level && this.level.theme === "moonlit-pools";
    if (!spool.active && progress >= 1) {
      return;
    }

    context.save();
    context.translate(spool.x, spool.y);
    if (spool.active) {
      const bob = Math.sin(timeSeconds * 3 + spool.x) * 3;
      context.translate(0, bob);
      context.rotate(Math.sin(timeSeconds * 1.4 + spool.x) * 0.08);

      const glow = context.createRadialGradient(0, 0, 2, 0, 0, spool.radius * 2.5);
      glow.addColorStop(
        0,
        moonlit ? "rgb(206 210 255 / 52%)" : "rgb(255 230 166 / 42%)"
      );
      glow.addColorStop(
        1,
        moonlit ? "rgb(163 170 255 / 0%)" : "rgb(255 230 166 / 0%)"
      );
      context.fillStyle = glow;
      context.beginPath();
      context.arc(0, 0, spool.radius * 2.5, 0, Math.PI * 2);
      context.fill();

      context.fillStyle = moonlit ? "#aeb9ee" : "#d7b676";
      context.strokeStyle = moonlit ? "#eff0ff" : "#fff0c8";
      context.lineWidth = 1.5;
      context.beginPath();
      context.ellipse(0, 0, spool.radius * 0.66, spool.radius, 0, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.strokeStyle = moonlit ? "#eff0ff" : "#fff0c8";
      context.lineWidth = 1;
      for (let wrap = -1; wrap <= 1; wrap += 1) {
        context.beginPath();
        context.moveTo(-spool.radius * 0.48, wrap * 5);
        context.lineTo(spool.radius * 0.48, wrap * 5);
        context.stroke();
      }
      context.fillStyle = moonlit ? "#f5f2ff" : "#fff4d8";
      context.beginPath();
      context.arc(0, 0, 2, 0, Math.PI * 2);
      context.fill();
    } else {
      context.globalAlpha = 1 - progress;
      context.strokeStyle = moonlit ? "#eff0ff" : "#fff0c8";
      context.lineWidth = 3 * (1 - progress) + 1;
      context.beginPath();
      context.arc(0, 0, spool.radius + progress * 27, 0, Math.PI * 2);
      context.stroke();
      for (let spark = 0; spark < 6; spark += 1) {
        const angle = spark * Math.PI / 3 + progress * 2;
        const radius = spool.radius + progress * 20;
        context.fillStyle = moonlit ? "#eff0ff" : "#fff0c8";
        context.beginPath();
        context.arc(Math.cos(angle) * radius, Math.sin(angle) * radius, 2, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.restore();
  }

  drawEffect(context, effect) {
    const progress = effect.elapsed / effect.duration;
    const radius = effect.type === "splash" ? 9 + progress * 37 : 12 + progress * 31;
    const moonlit = this.level && this.level.theme === "moonlit-pools";
    context.save();
    context.globalAlpha = 1 - progress;
    context.strokeStyle = effect.type === "splash"
      ? moonlit ? "#e5e8ff" : "#d7fff0"
      : moonlit ? "#e5e8ff" : "#fff0c8";
    context.lineWidth = 3 * (1 - progress) + 1;
    context.beginPath();
    context.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  draw(context, timeSeconds) {
    if (!this.level) {
      return;
    }

    this.currents.forEach((current) => this.drawCurrent(context, current, timeSeconds));
    this.eddies.forEach((eddy) => this.drawEddy(context, eddy, timeSeconds));
    this.spools.forEach((spool) => this.drawSpool(context, spool, timeSeconds));
    this.effects.forEach((effect) => this.drawEffect(context, effect));
  }
};

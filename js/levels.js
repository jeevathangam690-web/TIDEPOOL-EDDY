window.Tidepool = window.Tidepool || {};

window.Tidepool.startingLevel = {
  number: 1,
  name: "First Light",
  width: 960,
  height: 540,
  groundY: 500,
  playerStart: {
    x: 480,
    y: 500
  }
};
window.Tidepool.levels = [window.Tidepool.startingLevel];

function shorelineY(x, timeSeconds, height) {
  const progress = x / 960;
  return height * 0.73
    + Math.sin(progress * Math.PI * 2 + timeSeconds * 0.32) * 16
    + Math.sin(progress * Math.PI * 4 - timeSeconds * 0.2) * 6;
}

function traceShoreline(context, level, timeSeconds, offset = 0) {
  context.beginPath();
  context.moveTo(0, shorelineY(0, timeSeconds, level.height) + offset);
  for (let x = 12; x <= level.width; x += 12) {
    context.lineTo(x, shorelineY(x, timeSeconds, level.height) + offset);
  }
}

window.Tidepool.drawLevel = function drawLevel(context, level, timeSeconds = 0) {
  const sand = context.createLinearGradient(0, level.height * 0.68, 0, level.height);
  sand.addColorStop(0, "#e5d3a5");
  sand.addColorStop(1, "#c4ae79");
  context.fillStyle = sand;
  context.fillRect(0, 0, level.width, level.height);

  const ocean = context.createLinearGradient(0, 0, 0, level.height * 0.78);
  ocean.addColorStop(0, "#126080");
  ocean.addColorStop(0.48, "#16849a");
  ocean.addColorStop(1, "#42b7a8");
  context.fillStyle = ocean;
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(level.width, 0);
  context.lineTo(level.width, shorelineY(level.width, timeSeconds, level.height));
  for (let x = level.width; x >= 0; x -= 12) {
    context.lineTo(x, shorelineY(x, timeSeconds, level.height));
  }
  context.closePath();
  context.fill();

  const light = context.createRadialGradient(
    level.width * 0.38,
    level.height * 0.42,
    12,
    level.width * 0.38,
    level.height * 0.42,
    level.width * 0.58
  );
  light.addColorStop(0, "rgb(146 235 207 / 17%)");
  light.addColorStop(1, "rgb(146 235 207 / 0%)");
  context.fillStyle = light;
  context.fillRect(0, 0, level.width, level.height * 0.76);

  context.lineCap = "round";
  for (let row = 0; row < 6; row += 1) {
    const baseY = 58 + row * 48;
    context.beginPath();
    for (let x = 0; x <= level.width; x += 16) {
      const y = baseY
        + Math.sin(x * 0.018 + timeSeconds * 0.65 + row) * 3
        + Math.sin(x * 0.008 - timeSeconds * 0.42) * 2;
      if (x === 0) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    }
    context.strokeStyle = `rgb(220 250 235 / ${0.08 + row * 0.008})`;
    context.lineWidth = row % 2 === 0 ? 1.5 : 1;
    context.stroke();
  }

  traceShoreline(context, level, timeSeconds, 8);
  context.strokeStyle = "rgb(250 248 220 / 27%)";
  context.lineWidth = 14;
  context.stroke();
  traceShoreline(context, level, timeSeconds);
  context.strokeStyle = "rgb(255 255 232 / 82%)";
  context.lineWidth = 3;
  context.stroke();

  context.fillStyle = "rgb(255 250 223 / 27%)";
  for (let index = 0; index < 18; index += 1) {
    const x = (index * 173 + 61) % level.width;
    const y = shorelineY(x, timeSeconds, level.height) + 35 + (index % 4) * 24;
    context.beginPath();
    context.ellipse(x, y, 2 + index % 3, 1 + index % 2, 0, 0, Math.PI * 2);
    context.fill();
  }

  context.textAlign = "center";
  context.fillStyle = "rgb(239 255 239 / 90%)";
  context.font = "600 17px 'Segoe UI', sans-serif";
  context.fillText("A new tide is gathering", level.width / 2, level.height * 0.64);

  context.fillStyle = "rgb(227 248 233 / 72%)";
  context.font = "12px Consolas, monospace";
  context.fillText("YOUR TIDEPOOL AWAITS", level.width / 2, level.height * 0.64 + 24);
};

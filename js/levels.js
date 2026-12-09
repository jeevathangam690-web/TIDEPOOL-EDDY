window.Tidepool = window.Tidepool || {};

window.Tidepool.startingLevel = {
  width: 960,
  height: 540,
  playerStart: {
    x: 480,
    y: 270
  }
};

window.Tidepool.drawLevel = function drawLevel(context, level) {
  const background = context.createLinearGradient(0, 0, level.width, level.height);
  background.addColorStop(0, "#123f49");
  background.addColorStop(0.55, "#15515a");
  background.addColorStop(1, "#0b303c");

  context.fillStyle = background;
  context.fillRect(0, 0, level.width, level.height);

  const glow = context.createRadialGradient(
    level.width * 0.52,
    level.height * 0.46,
    8,
    level.width * 0.52,
    level.height * 0.46,
    level.height * 0.55
  );
  glow.addColorStop(0, "rgb(179 214 159 / 14%)");
  glow.addColorStop(1, "rgb(179 214 159 / 0%)");
  context.fillStyle = glow;
  context.fillRect(0, 0, level.width, level.height);

  context.strokeStyle = "rgb(205 234 190 / 16%)";
  context.lineWidth = 1;
  [42, 68, 96].forEach((radius) => {
    context.beginPath();
    context.ellipse(
      level.width * 0.52,
      level.height * 0.48,
      radius * 1.65,
      radius,
      0,
      0,
      Math.PI * 2
    );
    context.stroke();
  });

  context.textAlign = "center";
  context.fillStyle = "#e7f2d9";
  context.font = "600 17px 'Segoe UI', sans-serif";
  context.fillText("A new tide is gathering", level.width / 2, level.height * 0.78);

  context.fillStyle = "rgb(220 239 213 / 66%)";
  context.font = "12px Consolas, monospace";
  context.fillText("YOUR TIDEPOOL AWAITS", level.width / 2, level.height * 0.78 + 24);
};

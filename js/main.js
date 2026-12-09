"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

function drawPlaceholder() {
  const width = 960;
  const height = 540;
  const background = context.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, "#123f49");
  background.addColorStop(0.55, "#15515a");
  background.addColorStop(1, "#0b303c");

  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  const glow = context.createRadialGradient(
    width * 0.52,
    height * 0.46,
    8,
    width * 0.52,
    height * 0.46,
    height * 0.55
  );
  glow.addColorStop(0, "rgb(179 214 159 / 14%)");
  glow.addColorStop(1, "rgb(179 214 159 / 0%)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "rgb(205 234 190 / 16%)";
  context.lineWidth = 1;
  [42, 68, 96].forEach((radius) => {
    context.beginPath();
    context.ellipse(width * 0.52, height * 0.48, radius * 1.65, radius, 0, 0, Math.PI * 2);
    context.stroke();
  });

  context.textAlign = "center";
  context.fillStyle = "#e7f2d9";
  context.font = "600 17px 'Segoe UI', sans-serif";
  context.fillText("A new tide is gathering", width / 2, height * 0.78);

  context.fillStyle = "rgb(220 239 213 / 66%)";
  context.font = "12px Consolas, monospace";
  context.fillText("YOUR TIDEPOOL AWAITS", width / 2, height * 0.78 + 24);
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(
    (bounds.width / 960) * pixelRatio,
    0,
    0,
    (bounds.height / 540) * pixelRatio,
    0,
    0
  );
  drawPlaceholder();
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

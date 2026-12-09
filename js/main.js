const canvas = document.querySelector("#game-canvas");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('The game canvas "#game-canvas" was not found.');
}

const context = canvas.getContext("2d");

if (!context) {
  throw new Error("This browser does not support a 2D canvas context.");
}

const scene = {
  level: window.Tidepool.startingLevel,
  player: new window.Tidepool.Player(
    window.Tidepool.startingLevel.playerStart.x,
    window.Tidepool.startingLevel.playerStart.y
  ),
  elapsedSeconds: 0
};

function render(timeSeconds) {
  window.Tidepool.drawLevel(context, scene.level, timeSeconds);
  scene.player.draw(context, timeSeconds);
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(
    (bounds.width / scene.level.width) * pixelRatio,
    0,
    0,
    (bounds.height / scene.level.height) * pixelRatio,
    0,
    0
  );
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
}

let previousFrameTime = 0;

function gameLoop(timestamp) {
  const deltaSeconds = previousFrameTime
    ? Math.min((timestamp - previousFrameTime) / 1000, 0.05)
    : 0;
  previousFrameTime = timestamp;
  scene.elapsedSeconds += deltaSeconds;

  render(scene.elapsedSeconds);
  window.requestAnimationFrame(gameLoop);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
window.requestAnimationFrame(gameLoop);

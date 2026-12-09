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
  )
};

function render() {
  window.Tidepool.drawLevel(context, scene.level);
  scene.player.draw(context);
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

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
  render();
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

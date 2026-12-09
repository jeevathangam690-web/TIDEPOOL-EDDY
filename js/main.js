const canvas = document.querySelector("#game-canvas");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('The game canvas "#game-canvas" was not found.');
}

const context = canvas.getContext("2d");

if (!context) {
  throw new Error("This browser does not support a 2D canvas context.");
}

const mainMenu = document.querySelector("#main-menu");
const levelScreen = document.querySelector("#level-screen");
const instructionsScreen = document.querySelector("#instructions-screen");
const gameHud = document.querySelector("#game-hud");
const gameFrame = document.querySelector(".game-frame");
const gameStatus = document.querySelector("#game-status");
const soundToggle = document.querySelector("#sound-toggle");
const soundLabel = document.querySelector("#sound-label");
const screens = [mainMenu, levelScreen, instructionsScreen];
const heldKeys = new Set();
const sound = {
  enabled: false,
  context: null,
  gain: null
};

const scene = {
  level: window.Tidepool.startingLevel,
  player: new window.Tidepool.Player(
    window.Tidepool.startingLevel.playerStart.x,
    window.Tidepool.startingLevel.playerStart.y
  ),
  elapsedSeconds: 0,
  mode: "menu"
};

function render(timeSeconds) {
  window.Tidepool.drawLevel(context, scene.level, timeSeconds);
  scene.player.draw(context, timeSeconds);
}

function update(deltaSeconds) {
  if (scene.mode !== "playing") {
    return;
  }

  let horizontal = 0;
  let vertical = 0;

  if (heldKeys.has("arrowleft") || heldKeys.has("a")) horizontal -= 1;
  if (heldKeys.has("arrowright") || heldKeys.has("d")) horizontal += 1;
  if (heldKeys.has("arrowup") || heldKeys.has("w")) vertical -= 1;
  if (heldKeys.has("arrowdown") || heldKeys.has("s")) vertical += 1;

  if (horizontal === 0 && vertical === 0) {
    return;
  }

  const magnitude = Math.hypot(horizontal, vertical);
  const distance = 190 * deltaSeconds / magnitude;
  const radius = scene.player.radius;
  scene.player.x = Math.max(
    radius,
    Math.min(scene.level.width - radius, scene.player.x + horizontal * distance)
  );
  scene.player.y = Math.max(
    radius,
    Math.min(scene.level.height - radius, scene.player.y + vertical * distance)
  );
}

function showScreen(screen) {
  screens.forEach((item) => {
    item.hidden = item !== screen;
  });
  gameHud.hidden = true;
  gameFrame.classList.remove("is-playing");
  scene.mode = "menu";
  heldKeys.clear();
}

function launchLevel(level) {
  scene.level = level;
  scene.player.x = level.playerStart.x;
  scene.player.y = level.playerStart.y;
  scene.mode = "playing";
  screens.forEach((item) => {
    item.hidden = true;
  });
  gameHud.hidden = false;
  gameFrame.classList.add("is-playing");
  gameStatus.textContent = `Level ${String(level.number).padStart(2, "0")} · ${level.name}`;
}

function returnToMenu() {
  showScreen(mainMenu);
  gameStatus.textContent = "A small world, ready when you are · 01 / 01";
}

function createAmbientSound() {
  if (!window.AudioContext) {
    soundLabel.textContent = "Sound unavailable";
    soundToggle.disabled = true;
    gameStatus.textContent = "This browser does not support ambient sound.";
    return false;
  }

  sound.context = new window.AudioContext();
  const buffer = sound.context.createBuffer(
    1,
    sound.context.sampleRate * 3,
    sound.context.sampleRate
  );
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = Math.random() * 2 - 1;
  }

  const noise = sound.context.createBufferSource();
  const filter = sound.context.createBiquadFilter();
  sound.gain = sound.context.createGain();
  noise.buffer = buffer;
  noise.loop = true;
  filter.type = "lowpass";
  filter.frequency.value = 360;
  sound.gain.gain.value = 0;
  noise.connect(filter);
  filter.connect(sound.gain);
  sound.gain.connect(sound.context.destination);
  noise.start();
  return true;
}

function toggleSound() {
  if (!sound.context && !createAmbientSound()) {
    return;
  }

  sound.enabled = !sound.enabled;
  sound.gain.gain.setTargetAtTime(
    sound.enabled ? 0.035 : 0,
    sound.context.currentTime,
    0.35
  );
  soundToggle.setAttribute("aria-pressed", String(sound.enabled));
  soundLabel.textContent = sound.enabled ? "Sound: On" : "Sound: Off";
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

  update(deltaSeconds);
  render(scene.elapsedSeconds);
  window.requestAnimationFrame(gameLoop);
}

document.querySelector("#start-game").addEventListener("click", () => {
  launchLevel(window.Tidepool.levels[0]);
});
document.querySelector("#open-levels").addEventListener("click", () => {
  showScreen(levelScreen);
});
document.querySelector("#play-level-one").addEventListener("click", () => {
  launchLevel(window.Tidepool.levels[0]);
});
document.querySelector("#back-from-levels").addEventListener("click", returnToMenu);
document.querySelector("#open-instructions").addEventListener("click", () => {
  showScreen(instructionsScreen);
});
document.querySelector("#back-from-instructions").addEventListener("click", returnToMenu);
document.querySelector("#return-to-menu").addEventListener("click", returnToMenu);
soundToggle.addEventListener("click", toggleSound);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (scene.mode !== "playing") {
    return;
  }

  if (key === "escape") {
    returnToMenu();
    return;
  }

  if (
    ["arrowleft", "arrowright", "arrowup", "arrowdown", "w", "a", "s", "d"].includes(key)
  ) {
    event.preventDefault();
    heldKeys.add(key);
  }
});
window.addEventListener("keyup", (event) => {
  heldKeys.delete(event.key.toLowerCase());
});
window.addEventListener("blur", () => {
  heldKeys.clear();
});
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
window.requestAnimationFrame(gameLoop);

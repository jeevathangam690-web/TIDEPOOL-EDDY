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
const levelTutorial = document.querySelector("#level-tutorial");
const levelTutorialTitle = document.querySelector("#level-tutorial-title");
const levelTutorialSteps = document.querySelector("#level-tutorial-steps");
const tutorialObjective = document.querySelector("#tutorial-objective");
const bobbinOverlay = document.querySelector("#bobbin-overlay");
const gameHud = document.querySelector("#game-hud");
const gameOverScreen = document.querySelector("#game-over-screen");
const gameOverMessage = document.querySelector("#game-over-message");
const victoryScreen = document.querySelector("#victory-screen");
const victoryMessage = document.querySelector("#victory-message");
const victoryTotalScore = document.querySelector("#victory-total-score");
const victoryTotalStars = document.querySelector("#victory-total-stars");
const pauseScreen = document.querySelector("#pause-screen");
const levelCompleteScreen = document.querySelector("#level-complete-screen");
const levelCompleteTitle = document.querySelector("#level-complete-title");
const levelCompleteMessage = document.querySelector("#level-complete-message");
const hudLevelScore = document.querySelector("#hud-level-score");
const hudTotalScore = document.querySelector("#hud-total-score");
const completionStars = document.querySelector("#completion-stars");
const completionLevelScore = document.querySelector("#completion-level-score");
const completionTotalScore = document.querySelector("#completion-total-score");
const completionHighScore = document.querySelector("#completion-high-score");
const completionRewards = document.querySelector("#completion-rewards");
const gameFrame = document.querySelector(".game-frame");
const gameStatus = document.querySelector("#game-status");
const hudLevelLabel = document.querySelector("#hud-level-label");
const levelObjective = document.querySelector("#level-objective");
const levelList = document.querySelector("#level-list");
const levelProgressStatus = document.querySelector("#level-progress-status");
const musicToggle = document.querySelector("#music-toggle");
const musicLabel = document.querySelector("#music-label");
const effectsToggle = document.querySelector("#effects-toggle");
const effectsLabel = document.querySelector("#effects-label");
const bobbinLevelLabel = document.querySelector("#bobbin-level-label");
const bobbinTitle = document.querySelector("#bobbin-title");
const targetPattern = document.querySelector("#target-pattern");
const threadLines = document.querySelector("#thread-lines");
const progressCount = document.querySelector("#progress-count");
const progressTrack = document.querySelector("#progress-track");
const progressFill = document.querySelector("#progress-fill");
const correctCount = document.querySelector("#correct-count");
const incorrectCount = document.querySelector("#incorrect-count");
const bobbinFeedback = document.querySelector("#bobbin-feedback");
const nodeAButton = document.querySelector("#select-node-a");
const nodeBButton = document.querySelector("#select-node-b");
const previewNodeA = document.querySelector("#preview-node-a");
const previewNodeB = document.querySelector("#preview-node-b");
const windButton = document.querySelector("#wind-thread");
const screens = [mainMenu, levelScreen, instructionsScreen];
const heldKeys = new Set();
const bobbinSystem = new window.Tidepool.BobbinSystem();
const tideSystem = new window.Tidepool.TideSystem();
const platformSystem = new window.Tidepool.PlatformSystem();
const audioPreferencesStorageKey = "tidepool-eddy-audio-v1";
const audioSystem = new window.Tidepool.AudioSystem();
const progressionStorageKey = "tidepool-eddy-progress-v1";
const progression = {
  highestUnlockedLevel: 1,
  completedLevels: new Set()
};
const scoreRules = {
  patternComplete: 250,
  spoolCollected: 100,
  incorrectConnection: 25,
  speedPointsPerSecond: 2,
  speedTargetBaseSeconds: 120,
  speedTargetPerStepSeconds: 10
};
const scoreState = {
  levelScore: 0,
  totalScore: 0,
  patternPoints: 0,
  spoolPoints: 0,
  speedPoints: 0,
  penaltyPoints: 0,
  completedPatterns: 0,
  incorrectConnections: 0,
  elapsedSeconds: 0,
  finalized: false,
  highScores: {},
  result: null
};
let progressionStorageMessage =
  "Complete each level to unlock the next. Completed levels remain open to replay.";
const scene = {
  level: window.Tidepool.startingLevel,
  player: new window.Tidepool.Player(
    window.Tidepool.startingLevel.playerStart.x,
    window.Tidepool.startingLevel.playerStart.y
  ),
  elapsedSeconds: 0,
  mode: "menu",
  pausedMode: null,
  worldFeedbackTimer: 0
};

tideSystem.reset(scene.level);
platformSystem.reset(scene.level);

function loadAudioPreferences() {
  try {
    const savedPreferences = window.localStorage.getItem(audioPreferencesStorageKey);
    if (!savedPreferences) {
      return;
    }

    const preferences = JSON.parse(savedPreferences);
    if (preferences && typeof preferences.musicEnabled === "boolean") {
      audioSystem.musicEnabled = preferences.musicEnabled;
    }
    if (preferences && typeof preferences.effectsEnabled === "boolean") {
      audioSystem.effectsEnabled = preferences.effectsEnabled;
    }
  } catch (error) {
    console.error("Could not load audio preferences.", error);
    gameStatus.textContent = "Audio preferences couldn't be loaded.";
  }
}

function saveAudioPreferences() {
  try {
    window.localStorage.setItem(audioPreferencesStorageKey, JSON.stringify({
      musicEnabled: audioSystem.musicEnabled,
      effectsEnabled: audioSystem.effectsEnabled
    }));
  } catch (error) {
    console.error("Could not save audio preferences.", error);
    gameStatus.textContent = "Audio preferences couldn't be saved.";
  }
}

function updateAudioControls() {
  musicToggle.setAttribute("aria-pressed", String(audioSystem.musicEnabled));
  musicLabel.textContent = `Music: ${audioSystem.musicEnabled ? "On" : "Off"}`;
  effectsToggle.setAttribute("aria-pressed", String(audioSystem.effectsEnabled));
  effectsLabel.textContent = `Effects: ${audioSystem.effectsEnabled ? "On" : "Off"}`;
}

function getAudioScene() {
  const mode = scene.mode === "paused" ? scene.pausedMode : scene.mode;
  return ["tutorial", "playing", "bobbin", "gameover", "level-complete", "victory"].includes(mode)
    ? "gameplay"
    : "menu";
}

function unlockAudioForInteraction() {
  try {
    audioSystem.unlock(getAudioScene());
    return true;
  } catch (error) {
    console.error("Could not initialize game audio.", error);
    gameStatus.textContent = "Audio is unavailable in this browser.";
    musicToggle.disabled = true;
    effectsToggle.disabled = true;
    return false;
  }
}

function toggleMusic() {
  audioSystem.setMusicEnabled(!audioSystem.musicEnabled);
  updateAudioControls();
  saveAudioPreferences();
}

function toggleEffects() {
  audioSystem.setEffectsEnabled(!audioSystem.effectsEnabled);
  updateAudioControls();
  saveAudioPreferences();
}

function loadProgression() {
  let savedProgress;
  try {
    const serialized = window.localStorage.getItem(progressionStorageKey);
    if (!serialized) {
      return;
    }
    savedProgress = JSON.parse(serialized);
  } catch (error) {
    console.error("Could not load saved level progress.", error);
    progressionStorageMessage = "Saved progress couldn't be read; Level 1 is unlocked.";
    return;
  }

  if (!savedProgress || typeof savedProgress !== "object") {
    progressionStorageMessage = "Saved progress is invalid; Level 1 is unlocked.";
    return;
  }

  const maximumLevel = window.Tidepool.levels.length;
  if (
    Number.isInteger(savedProgress.highestUnlockedLevel)
    && savedProgress.highestUnlockedLevel >= 1
  ) {
    progression.highestUnlockedLevel = Math.min(
      savedProgress.highestUnlockedLevel,
      maximumLevel
    );
  }
  if (Array.isArray(savedProgress.completedLevels)) {
    savedProgress.completedLevels.forEach((levelNumber) => {
      if (
        Number.isInteger(levelNumber)
        && levelNumber >= 1
        && levelNumber <= maximumLevel
      ) {
        progression.completedLevels.add(levelNumber);
      }
    });
  }
  if (savedProgress.highScores && typeof savedProgress.highScores === "object") {
    Object.entries(savedProgress.highScores).forEach(([levelNumber, record]) => {
      const number = Number(levelNumber);
      if (
        Number.isInteger(number)
        && number >= 1
        && number <= maximumLevel
        && record
        && Number.isFinite(record.score)
        && record.score >= 0
        && Number.isInteger(record.stars)
        && record.stars >= 1
        && record.stars <= 3
        && Number.isFinite(record.timeSeconds)
        && record.timeSeconds >= 0
      ) {
        scoreState.highScores[number] = {
          score: Math.floor(record.score),
          stars: record.stars,
          timeSeconds: record.timeSeconds
        };
      }
    });
  }
  refreshTotalScore();
}

function saveProgression() {
  try {
    window.localStorage.setItem(progressionStorageKey, JSON.stringify({
      highestUnlockedLevel: progression.highestUnlockedLevel,
      completedLevels: [...progression.completedLevels].sort((first, second) => first - second),
      highScores: scoreState.highScores
    }));
    progressionStorageMessage =
      "Complete each level to unlock the next. Completed levels remain open to replay.";
  } catch (error) {
    console.error("Could not save level progress.", error);
    progressionStorageMessage =
      "Progress is available for this visit, but couldn't be saved in this browser.";
  }
  levelProgressStatus.textContent = progressionStorageMessage;
}

function updateScoreDisplay() {
  hudLevelScore.textContent = String(scoreState.levelScore);
  hudTotalScore.textContent = String(scoreState.totalScore);
}

function refreshTotalScore() {
  const savedScore = Object.values(scoreState.highScores).reduce(
    (total, record) => total + record.score,
    0
  );
  const currentBest = scoreState.highScores[scene.level.number];
  const currentImprovement = Math.max(
    0,
    scoreState.levelScore - (currentBest ? currentBest.score : 0)
  );
  scoreState.totalScore = savedScore + currentImprovement;
}

function resetLevelScore() {
  scoreState.levelScore = 0;
  scoreState.patternPoints = 0;
  scoreState.spoolPoints = 0;
  scoreState.speedPoints = 0;
  scoreState.penaltyPoints = 0;
  scoreState.completedPatterns = 0;
  scoreState.incorrectConnections = 0;
  scoreState.elapsedSeconds = 0;
  scoreState.finalized = false;
  scoreState.result = null;
  refreshTotalScore();
  updateScoreDisplay();
}

function changeLevelScore(points) {
  const previousScore = scoreState.levelScore;
  scoreState.levelScore = Math.max(0, previousScore + points);
  const scoreChange = scoreState.levelScore - previousScore;
  refreshTotalScore();
  updateScoreDisplay();
  return scoreChange;
}

function awardPatternPoints() {
  const gained = changeLevelScore(scoreRules.patternComplete);
  scoreState.patternPoints += gained;
  scoreState.completedPatterns += 1;
}

function awardSpoolPoints() {
  const gained = changeLevelScore(scoreRules.spoolCollected);
  scoreState.spoolPoints += gained;
}

function deductIncorrectPoints() {
  const lost = -changeLevelScore(-scoreRules.incorrectConnection);
  scoreState.penaltyPoints += lost;
  scoreState.incorrectConnections += 1;
}

function calculateLevelScore() {
  if (scoreState.finalized) {
    return scoreState.result;
  }

  const elapsedSeconds = scoreState.elapsedSeconds;
  const totalSteps = scene.level.bobbinStations.reduce(
    (total, station) => total + station.targetPattern.length,
    0
  );
  const speedTargetSeconds = scoreRules.speedTargetBaseSeconds
    + totalSteps * scoreRules.speedTargetPerStepSeconds;
  const speedBonus = Math.max(
    0,
    Math.floor((speedTargetSeconds - elapsedSeconds) * scoreRules.speedPointsPerSecond)
  );
  scoreState.speedPoints += changeLevelScore(speedBonus);

  const patternBase = scoreState.completedPatterns * scoreRules.patternComplete;
  const possibleBonus = scene.level.tide.spools.length * scoreRules.spoolCollected
    + speedTargetSeconds * scoreRules.speedPointsPerSecond;
  const threeStarScore = patternBase + Math.ceil(possibleBonus * 0.5);
  const stars = scoreState.levelScore >= threeStarScore
    ? 3
    : scoreState.levelScore >= Math.ceil(patternBase * 0.6)
      ? 2
      : 1;
  const previousBest = scoreState.highScores[scene.level.number];
  const isNewHighScore = !previousBest || scoreState.levelScore > previousBest.score;
  const record = {
    score: Math.max(scoreState.levelScore, previousBest ? previousBest.score : 0),
    stars: Math.max(stars, previousBest ? previousBest.stars : 0),
    timeSeconds: isNewHighScore ? elapsedSeconds : previousBest.timeSeconds
  };
  if (isNewHighScore || !previousBest || stars > previousBest.stars) {
    scoreState.highScores[scene.level.number] = record;
  }
  refreshTotalScore();
  updateScoreDisplay();

  scoreState.finalized = true;
  scoreState.result = {
    elapsedSeconds,
    speedTargetSeconds,
    speedBonus: scoreState.speedPoints,
    stars,
    isNewHighScore,
    highScore: record.score
  };
  return scoreState.result;
}

function updateCompletionScore(result) {
  completionStars.textContent = `${"★".repeat(result.stars)}${"☆".repeat(3 - result.stars)}`;
  completionStars.setAttribute(
    "aria-label",
    `${result.stars} ${result.stars === 1 ? "star" : "stars"}`
  );
  completionLevelScore.textContent = String(scoreState.levelScore);
  completionTotalScore.textContent = String(scoreState.totalScore);
  completionHighScore.textContent = String(result.highScore);
  const rewards = [
    `Patterns +${scoreState.patternPoints}`,
    `Spools +${scoreState.spoolPoints}`,
    `Speed +${result.speedBonus}`,
    `Mistakes −${scoreState.penaltyPoints}`
  ];
  completionRewards.textContent =
    `${result.isNewHighScore ? "NEW LEVEL HIGH SCORE · " : ""}${rewards.join(" · ")}`;
}

function updateVictoryScore() {
  const maximumStars = window.Tidepool.levels.length * 3;
  const totalStars = Math.min(
    maximumStars,
    Object.values(scoreState.highScores).reduce((total, record) => total + record.stars, 0)
  );
  victoryTotalScore.textContent = String(scoreState.totalScore);
  victoryTotalStars.textContent = `${totalStars} / ${maximumStars}`;
  victoryTotalStars.setAttribute("aria-label", `${totalStars} of ${maximumStars} stars earned`);
  victoryMessage.textContent = scene.level.completionMessage
    || "You mastered the final tide and wound every pattern. The whole coast glows in your wake!";
}

function updateLevelProgress(level) {
  progression.completedLevels.add(level.number);
  progression.highestUnlockedLevel = Math.max(
    progression.highestUnlockedLevel,
    Math.min(level.number + 1, window.Tidepool.levels.length)
  );
  saveProgression();
  populateLevelList();
}

function populateLevelList() {
  levelList.replaceChildren();
  levelProgressStatus.textContent = progressionStorageMessage;
  for (const level of window.Tidepool.levels) {
    const button = document.createElement("button");
    const number = document.createElement("span");
    const copy = document.createElement("span");
    const name = document.createElement("strong");
    const detail = document.createElement("span");
    const status = document.createElement("span");
    const arrow = document.createElement("span");
    const stationCount = level.bobbinStations.length;
    const totalSteps = level.bobbinStations.reduce(
      (count, station) => count + station.targetPattern.length,
      0
    );
    const unlocked = level.number <= progression.highestUnlockedLevel;
    const completed = progression.completedLevels.has(level.number);

    button.className = "level-card";
    button.classList.toggle("is-locked", !unlocked);
    button.classList.toggle("is-completed", completed);
    button.type = "button";
    button.disabled = !unlocked;
    button.setAttribute(
      "aria-label",
      unlocked
        ? `${completed ? "Replay completed" : "Play"} Level ${level.number}: ${level.name}. ${completed ? "Completed." : "Unlocked."}`
        : `Level ${level.number}: ${level.name}. Locked. Complete Level ${level.number - 1} to unlock.`
    );
    number.className = "level-number";
    number.textContent = String(level.number).padStart(2, "0");
    copy.className = "level-card-copy";
    name.textContent = level.name;
    detail.textContent = level.tutorial
      ? `Beginner tutorial · ${totalSteps} steps`
      : stationCount > 1
        ? `${stationCount} bobbins · ${totalSteps} thread steps`
        : `Thread pattern · ${totalSteps} steps`;
    status.className = `level-status ${completed ? "is-completed" : unlocked ? "is-unlocked" : "is-locked"}`;
    status.textContent = completed
      ? "Completed · Replay anytime"
      : unlocked
        ? "Unlocked"
        : `Locked · Complete Level ${level.number - 1}`;
    arrow.className = "level-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = unlocked ? "→" : "×";
    copy.append(name, detail, status);
    button.append(number, copy, arrow);
    if (unlocked) {
      button.addEventListener("click", () => launchLevel(level));
    }
    levelList.append(button);
  }
}

function updateThreadPreview(connections) {
  threadLines.replaceChildren();
  connections.slice(-20).forEach((connection, index) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const offset = (index % 5 - 2) * 3;
    const startX = connection.from === "A" ? 70 : 230;
    const endX = connection.to === "A" ? 70 : 230;
    let pathData;

    if (connection.from === connection.to) {
      const direction = connection.from === "A" ? -1 : 1;
      pathData = `M ${startX} 36 C ${startX + direction * 34} ${10 - offset}, ${startX + direction * 38} ${61 + offset}, ${startX} 36`;
    } else {
      pathData = `M ${startX} 36 C ${startX} ${20 - offset}, ${endX} ${20 - offset}, ${endX} 36`;
    }

    path.setAttribute("d", pathData);
    path.setAttribute("class", `thread-line ${connection.correct ? "is-correct" : "is-incorrect"}`);
    threadLines.append(path);
  });
}

function updateBobbinPanel() {
  const session = bobbinSystem.session;
  if (!session) {
    return;
  }

  const { level, station, state } = session;
  const patternLength = station.targetPattern.length;
  bobbinLevelLabel.textContent = `LEVEL ${String(level.number).padStart(2, "0")} · ${level.name.toUpperCase()}`;
  bobbinTitle.textContent = station.label;
  targetPattern.replaceChildren();
  station.targetPattern.forEach((node, index) => {
    const step = document.createElement("span");
    const number = document.createElement("small");
    const anchor = document.createElement("strong");
    step.className = "pattern-step";
    if (index < state.progress) {
      step.classList.add("is-complete");
    } else if (index === state.progress && !state.completed) {
      step.classList.add("is-current");
    }
    number.textContent = String(index + 1).padStart(2, "0");
    anchor.textContent = node;
    step.setAttribute("aria-label", `Step ${index + 1}: Node ${node}`);
    step.append(number, anchor);
    targetPattern.append(step);
  });

  updateThreadPreview(state.connections);
  progressCount.textContent = `${state.progress} / ${patternLength}`;
  progressTrack.setAttribute("aria-valuemax", String(patternLength));
  progressTrack.setAttribute("aria-valuenow", String(state.progress));
  progressFill.style.width = `${(state.progress / patternLength) * 100}%`;
  correctCount.textContent = String(state.correctCount);
  incorrectCount.textContent = String(state.incorrectCount);
  bobbinFeedback.textContent = state.feedback;
  bobbinFeedback.className = `bobbin-feedback is-${state.feedbackType}`;
  nodeAButton.setAttribute("aria-pressed", String(state.selectedNode === "A"));
  nodeBButton.setAttribute("aria-pressed", String(state.selectedNode === "B"));
  previewNodeA.classList.toggle("is-selected", state.selectedNode === "A");
  previewNodeB.classList.toggle("is-selected", state.selectedNode === "B");
  previewNodeA.classList.toggle("is-current", state.currentNode === "A");
  previewNodeB.classList.toggle("is-current", state.currentNode === "B");
  const spoolStatus = bobbinSystem.getSpoolStatus();
  windButton.disabled = state.completed || Boolean(spoolStatus && spoolStatus.overheated);
}

function updateSpoolMeters() {
  const status = bobbinSystem.getSpoolStatus();
  if (!status) {
    return;
  }

  const energyPercent = status.energyCapacity > 0
    ? (status.energy / status.energyCapacity) * 100
    : 0;
  document.querySelectorAll("[data-spool-display]").forEach((display) => {
    display.classList.toggle("is-low", energyPercent <= 20);
    display.classList.toggle("is-overheated", status.overheated);

    const energyValue = display.querySelector("[data-energy-value]");
    const energyTrack = display.querySelector("[data-energy-track]");
    const energyFill = display.querySelector("[data-energy-fill]");
    const temperatureValue = display.querySelector("[data-temperature-value]");
    const temperatureTrack = display.querySelector("[data-temperature-track]");
    const temperatureFill = display.querySelector("[data-temperature-fill]");
    const warning = display.querySelector("[data-overheat-warning]");

    energyValue.textContent = String(Math.round(energyPercent));
    energyTrack.setAttribute("aria-valuemax", String(status.energyCapacity));
    energyTrack.setAttribute("aria-valuenow", String(Math.round(status.energy)));
    energyTrack.setAttribute(
      "aria-valuetext",
      `${Math.round(energyPercent)} percent`
    );
    energyFill.style.width = `${energyPercent}%`;

    temperatureValue.textContent = String(Math.round(status.temperature));
    temperatureTrack.setAttribute("aria-valuemax", String(status.maxTemperature));
    temperatureTrack.setAttribute(
      "aria-valuenow",
      String(Math.round(status.temperature))
    );
    temperatureTrack.setAttribute(
      "aria-valuetext",
      `${Math.round(status.temperature)} degrees Celsius`
    );
    temperatureFill.style.width = `${Math.min(
      (status.temperature / status.maxTemperature) * 100,
      100
    )}%`;
    warning.hidden = !status.overheated;
  });
}

function updateLevelObjective() {
  const stations = scene.level.bobbinStations;
  if (scene.level.completionOnBobbin && stations.length > 1) {
    const completedCount = stations.filter(
      (station) => station.progressState && station.progressState.completed
    ).length;
    levelObjective.textContent =
      `${scene.level.objective} · ${completedCount}/${stations.length}`;
    return;
  }
  levelObjective.textContent = scene.level.objective;
}

function areAllBobbinStationsComplete(level) {
  return level.bobbinStations.every(
    (station) => station.progressState && station.progressState.completed
  );
}

function triggerGameOver(reason) {
  clearWorldFeedback();
  scene.mode = "gameover";
  scene.pausedMode = null;
  heldKeys.clear();
  bobbinSystem.exit();
  levelTutorial.hidden = true;
  bobbinOverlay.hidden = true;
  pauseScreen.hidden = true;
  victoryScreen.hidden = true;
  levelCompleteScreen.hidden = true;
  gameHud.hidden = true;
  gameOverMessage.textContent = reason;
  gameOverScreen.hidden = false;
  gameStatus.textContent = "Game over · Spool energy depleted.";
}

function handleWindResult(result) {
  if (!result) {
    return;
  }
  if (result.gameOver) {
    triggerGameOver("The spool ran out of energy before the bobbin pattern was complete.");
    return;
  }

  if (result.accepted) {
    audioSystem.playWind();
  }
  if (result.accepted && result.correct === false) {
    deductIncorrectPoints();
  } else if (result.accepted && result.correct && result.complete) {
    awardPatternPoints();
  }
  updateSpoolMeters();
  if (bobbinSystem.session) {
    updateBobbinPanel();
  }
  if (result.complete && result.correct) {
    updateLevelObjective();
    gameStatus.textContent = "Bobbin pattern complete!";
    if (
      scene.level.completionOnBobbin
      && areAllBobbinStationsComplete(scene.level)
    ) {
      showLevelComplete();
    }
  }
}

function populateTutorial(level) {
  levelTutorialTitle.textContent = level.tutorial.title;
  tutorialObjective.textContent = level.objective;
  levelTutorialSteps.replaceChildren();
  level.tutorial.steps.forEach((text) => {
    const step = document.createElement("li");
    step.textContent = text;
    levelTutorialSteps.append(step);
  });
}

function dismissTutorial() {
  if (scene.mode !== "tutorial") {
    return;
  }
  levelTutorial.hidden = true;
  scene.mode = "playing";
  gameStatus.textContent = `Level ${String(scene.level.number).padStart(2, "0")} · ${scene.level.name}`;
}

function showLevelComplete() {
  const scoreResult = calculateLevelScore();
  updateCompletionScore(scoreResult);
  audioSystem.playCompletion();
  clearWorldFeedback();
  const isVictory = scene.level.number === window.Tidepool.levels.length;
  scene.mode = isVictory ? "victory" : "level-complete";
  scene.pausedMode = null;
  heldKeys.clear();
  bobbinSystem.exit();
  updateLevelProgress(scene.level);
  levelTutorial.hidden = true;
  bobbinOverlay.hidden = true;
  pauseScreen.hidden = true;
  gameOverScreen.hidden = true;
  gameHud.hidden = true;
  levelCompleteScreen.hidden = isVictory;
  victoryScreen.hidden = !isVictory;
  if (isVictory) {
    updateVictoryScore();
    gameStatus.textContent = "Victory · The tide is yours!";
    return;
  }

  levelCompleteTitle.textContent = scene.level.completionTitle
    || `Level ${scene.level.number} Completed`;
  levelCompleteMessage.textContent = scene.level.completionMessage
    || (scene.level.bobbinStations.length > 1
      ? `You completed all ${scene.level.bobbinStations.length} bobbin patterns in ${scene.level.name}. The tidepool is yours to explore.`
      : `You completed the ${scene.level.name} bobbin pattern. The cove is yours to explore.`);
  levelCompleteScreen.hidden = false;
  gameStatus.textContent = levelCompleteTitle.textContent;
}

function continueExploring() {
  levelCompleteScreen.hidden = true;
  scene.mode = "playing";
  gameHud.hidden = false;
  gameStatus.textContent = `${scene.level.name} · Pattern complete. Explore the tidepools.`;
}

function pauseGame() {
  if (!["tutorial", "playing", "bobbin"].includes(scene.mode)) {
    return;
  }

  scene.pausedMode = scene.mode;
  scene.mode = "paused";
  heldKeys.clear();
  pauseScreen.hidden = false;
}

function resumeGame() {
  if (scene.mode !== "paused" || !scene.pausedMode) {
    return;
  }

  scene.mode = scene.pausedMode;
  scene.pausedMode = null;
  pauseScreen.hidden = true;
}

function showWorldFeedback(message, kind) {
  scene.worldFeedbackTimer = 1.8;
  gameStatus.classList.remove("is-collision", "is-pickup");
  gameStatus.classList.add(`is-${kind}`);
  gameStatus.textContent = message;
}

function clearWorldFeedback() {
  scene.worldFeedbackTimer = 0;
  gameStatus.classList.remove("is-collision", "is-pickup");
}

function render(timeSeconds) {
  window.Tidepool.drawLevel(context, scene.level, timeSeconds);
  tideSystem.draw(context, timeSeconds);
  bobbinSystem.draw(
    context,
    scene.level,
    scene.player,
    timeSeconds,
    scene.mode === "playing"
      || (scene.mode === "paused" && scene.pausedMode === "playing")
  );
  scene.player.draw(context, timeSeconds);
}

function update(deltaSeconds) {
  if (["paused", "gameover", "victory"].includes(scene.mode)) {
    return;
  }

  if (["tutorial", "playing", "bobbin"].includes(scene.mode)) {
    scoreState.elapsedSeconds += deltaSeconds;
  }

  const spoolUpdate = bobbinSystem.update(
    deltaSeconds,
    scene.mode === "bobbin" && heldKeys.has(" ")
  );
  if (spoolUpdate) {
    updateSpoolMeters();
    if (spoolUpdate.overheatChanged && bobbinSystem.session) {
      updateBobbinPanel();
    }
    if (spoolUpdate.windResult) {
      handleWindResult(spoolUpdate.windResult);
    }
  }

  if (scene.mode !== "playing") {
    return;
  }

  scene.player.update(deltaSeconds, {
    left: heldKeys.has("arrowleft") || heldKeys.has("a"),
    right: heldKeys.has("arrowright") || heldKeys.has("d")
  }, scene.level);

  platformSystem.update(deltaSeconds, scene.player);
  const tideEvents = tideSystem.update(deltaSeconds, scene.player, bobbinSystem);
  tideEvents.forEach((event) => {
    if (event.type === "collision") {
      showWorldFeedback("Swept by the tide! Keep moving.", "collision");
    } else if (event.type === "pickup") {
      awardSpoolPoints();
      audioSystem.playPickup();
      updateSpoolMeters();
      showWorldFeedback(`Thread spool collected · +${event.energyRestored} energy`, "pickup");
    }
  });

  if (scene.worldFeedbackTimer > 0) {
    scene.worldFeedbackTimer = Math.max(0, scene.worldFeedbackTimer - deltaSeconds);
    if (scene.worldFeedbackTimer === 0) {
      clearWorldFeedback();
      gameStatus.textContent =
        `Level ${String(scene.level.number).padStart(2, "0")} · ${scene.level.name}`;
    }
  }
}

function showScreen(screen) {
  clearWorldFeedback();
  bobbinSystem.exit();
  levelTutorial.hidden = true;
  bobbinOverlay.hidden = true;
  pauseScreen.hidden = true;
  scene.pausedMode = null;
  gameOverScreen.hidden = true;
  victoryScreen.hidden = true;
  levelCompleteScreen.hidden = true;
  screens.forEach((item) => {
    item.hidden = item !== screen;
  });
  gameHud.hidden = true;
  gameFrame.classList.remove("is-playing");
  scene.mode = "menu";
  audioSystem.setScene("menu");
  heldKeys.clear();
  scene.player.stop();
}

function launchLevel(level) {
  if (level.number > progression.highestUnlockedLevel) {
    gameStatus.textContent =
      `Level ${level.number} is locked. Complete Level ${level.number - 1} first.`;
    return;
  }
  if (!scoreState.finalized) {
    scoreState.levelScore = 0;
  }
  bobbinSystem.startLevel(level);
  tideSystem.reset(level);
  clearWorldFeedback();
  scene.elapsedSeconds = 0;
  scene.pausedMode = null;
  levelCompleteScreen.hidden = true;
  levelTutorial.hidden = !level.tutorial;
  bobbinOverlay.hidden = true;
  pauseScreen.hidden = true;
  gameOverScreen.hidden = true;
  victoryScreen.hidden = true;
  heldKeys.clear();
  scene.level = level;
  resetLevelScore();
  platformSystem.reset(level);
  scene.player.reset(level.playerStart.x, level.playerStart.y);
  scene.mode = level.tutorial ? "tutorial" : "playing";
  audioSystem.setScene("gameplay");
  if (level.tutorial) {
    populateTutorial(level);
  }
  screens.forEach((item) => {
    item.hidden = true;
  });
  gameHud.hidden = false;
  hudLevelLabel.textContent =
    `LEVEL ${String(level.number).padStart(2, "0")} · ${level.name.toUpperCase()}`;
  updateLevelObjective();
  gameFrame.classList.add("is-playing");
  gameStatus.textContent = `Level ${String(level.number).padStart(2, "0")} · ${level.name}`;
  updateSpoolMeters();
  if (bobbinSystem.getSpoolStatus().energy <= 0) {
    triggerGameOver("This level started with no spool energy available.");
  }
}

function returnToMenu() {
  showScreen(mainMenu);
  gameStatus.textContent = "A small world, ready when you are · 01 / 01";
}

function enterBobbin() {
  const session = bobbinSystem.enter(scene.level, scene.player);
  if (!session) {
    gameStatus.textContent = "Move closer to a bobbin station, then press E.";
    return;
  }

  scene.mode = "bobbin";
  clearWorldFeedback();
  heldKeys.clear();
  gameHud.hidden = true;
  bobbinOverlay.hidden = false;
  gameStatus.textContent = `Winding station · Level ${String(scene.level.number).padStart(2, "0")}`;
  updateBobbinPanel();
  updateSpoolMeters();
}

function exitBobbin() {
  bobbinSystem.exit();
  clearWorldFeedback();
  bobbinOverlay.hidden = true;
  gameHud.hidden = false;
  scene.mode = "playing";
  heldKeys.clear();
  gameStatus.textContent = "Station closed · Press E near a bobbin to continue.";
}

function selectBobbinNode(node) {
  if (bobbinSystem.selectNode(node)) {
    updateBobbinPanel();
  }
}

function windThread() {
  const result = bobbinSystem.wind();
  handleWindResult(result);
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
let frameScheduled = false;

function gameLoop(timestamp) {
  const deltaSeconds = previousFrameTime
    ? Math.min((timestamp - previousFrameTime) / 1000, 0.05)
    : 0;
  previousFrameTime = timestamp;
  if (scene.mode !== "paused") {
    scene.elapsedSeconds += deltaSeconds;
  }

  update(deltaSeconds);
  render(scene.elapsedSeconds);
  scheduleGameLoop();
}

function scheduleGameLoop() {
  if (frameScheduled) {
    return;
  }

  frameScheduled = true;
  window.requestAnimationFrame((timestamp) => {
    frameScheduled = false;
    gameLoop(timestamp);
  });
}

loadAudioPreferences();
audioSystem.setPreferences({
  musicEnabled: audioSystem.musicEnabled,
  effectsEnabled: audioSystem.effectsEnabled
});
updateAudioControls();
loadProgression();
populateLevelList();
document.querySelector("#start-game").addEventListener("click", () => {
  launchLevel(window.Tidepool.levels[0]);
});
document.querySelector("#open-levels").addEventListener("click", () => {
  showScreen(levelScreen);
});
document.querySelector("#back-from-levels").addEventListener("click", returnToMenu);
document.querySelector("#open-instructions").addEventListener("click", () => {
  showScreen(instructionsScreen);
});
document.querySelector("#back-from-instructions").addEventListener("click", returnToMenu);
document.querySelector("#pause-game").addEventListener("click", pauseGame);
document.querySelector("#return-to-menu").addEventListener("click", returnToMenu);
document.querySelector("#resume-game").addEventListener("click", resumeGame);
document.querySelector("#restart-level").addEventListener("click", () => {
  launchLevel(scene.level);
});
document.querySelector("#pause-menu").addEventListener("click", returnToMenu);
document.querySelector("#begin-level").addEventListener("click", dismissTutorial);
document.querySelector("#continue-level").addEventListener("click", continueExploring);
document.querySelector("#level-complete-menu").addEventListener("click", returnToMenu);
document.querySelector("#retry-level").addEventListener("click", () => {
  launchLevel(scene.level);
});
document.querySelector("#game-over-menu").addEventListener("click", returnToMenu);
document.querySelector("#victory-replay").addEventListener("click", () => {
  launchLevel(scene.level);
});
document.querySelector("#victory-menu").addEventListener("click", returnToMenu);
document.querySelector("#exit-bobbin").addEventListener("click", exitBobbin);
nodeAButton.addEventListener("click", () => selectBobbinNode("A"));
nodeBButton.addEventListener("click", () => selectBobbinNode("B"));
windButton.addEventListener("click", windThread);
musicToggle.addEventListener("click", toggleMusic);
effectsToggle.addEventListener("click", toggleEffects);

document.addEventListener("click", (event) => {
  const button = event.target instanceof Element
    ? event.target.closest("button")
    : null;
  if (!button || button.disabled) {
    return;
  }
  unlockAudioForInteraction();
  audioSystem.playButton();
}, true);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (scene.mode === "paused") {
    if (key === "escape") {
      event.preventDefault();
      resumeGame();
    } else if ([" ", "arrowleft", "arrowright", "a", "d"].includes(key)) {
      event.preventDefault();
    }
    return;
  }

  if (scene.mode === "tutorial") {
    if (key === "escape") {
      event.preventDefault();
      pauseGame();
      return;
    }
    if (key === "enter" || key === " " || key === "space" || key === "spacebar") {
      event.preventDefault();
      dismissTutorial();
    }
    return;
  }

  if (scene.mode === "bobbin") {
    if (key === "escape") {
      event.preventDefault();
      pauseGame();
      return;
    }
    if (key === "e") {
      event.preventDefault();
      if (!event.repeat) {
        exitBobbin();
      }
      return;
    }
    if (key === "arrowleft" || key === "a") {
      event.preventDefault();
      selectBobbinNode("A");
      return;
    }
    if (key === "arrowright" || key === "d") {
      event.preventDefault();
      selectBobbinNode("B");
      return;
    }
    if (key === " " || key === "space" || key === "spacebar") {
      event.preventDefault();
      if (!event.repeat && !heldKeys.has(" ")) {
        heldKeys.add(" ");
        windThread();
      }
    }
    return;
  }

  if (scene.mode !== "playing") {
    return;
  }

  if (key === "escape") {
    event.preventDefault();
    pauseGame();
    return;
  }

  if (key === "e") {
    event.preventDefault();
    if (!event.repeat) {
      enterBobbin();
    }
    return;
  }

  if (["arrowleft", "arrowright", "a", "d"].includes(key)) {
    event.preventDefault();
    heldKeys.add(key);
    return;
  }

  if (key === " " || key === "space" || key === "spacebar") {
    event.preventDefault();
    if (!event.repeat) {
      const wasGrounded = scene.player.grounded;
      scene.player.jump();
      if (wasGrounded && !scene.player.grounded) {
        audioSystem.playJump();
      }
    }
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
scheduleGameLoop();

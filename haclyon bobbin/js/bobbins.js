window.Tidepool = window.Tidepool || {};

function createStationState(station) {
  if (!station.progressState) {
    station.progressState = {
      progress: 0,
      correctCount: 0,
      incorrectCount: 0,
      currentNode: "A",
      selectedNode: "B",
      connections: [],
      completed: false,
      feedbackType: "neutral",
      feedback: "Choose an anchor, then press Space to wind."
    };
  }
  return station.progressState;
}

function getNodePosition(station, node) {
  return {
    x: station.x + (node === "A" ? -28 : 28),
    y: station.y - 42
  };
}

function drawConnection(context, station, connection, index) {
  const start = getNodePosition(station, connection.from);
  const end = getNodePosition(station, connection.to);
  const offset = (index % 5 - 2) * 2;

  context.beginPath();
  if (connection.from === connection.to) {
    const direction = connection.from === "A" ? -1 : 1;
    context.moveTo(start.x, start.y);
    context.bezierCurveTo(
      start.x + direction * (14 + index % 3 * 3),
      start.y - 24 - offset,
      start.x + direction * (17 + index % 3 * 3),
      start.y + 10,
      start.x,
      start.y
    );
  } else {
    context.moveTo(start.x, start.y);
    context.bezierCurveTo(
      start.x,
      start.y - 15 - offset,
      end.x,
      end.y - 15 - offset,
      end.x,
      end.y
    );
  }
  context.strokeStyle = connection.correct ? "#c6f0dc" : "#f08c82";
  context.lineWidth = connection.correct ? 2.5 : 2;
  context.lineCap = "round";
  context.stroke();
}

function drawBobbin(context, station, timeSeconds, isNearby, active) {
  const state = createStationState(station);
  const bob = Math.sin(timeSeconds * 2.1 + station.x) * 1.2;

  if (isNearby || active || state.completed) {
    context.save();
    context.fillStyle = state.completed
      ? "rgb(176 231 195 / 14%)"
      : "rgb(241 208 145 / 12%)";
    context.beginPath();
    context.ellipse(station.x, station.y - 27 + bob, 48, 47, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  context.fillStyle = "rgb(20 61 60 / 23%)";
  context.beginPath();
  context.ellipse(station.x, station.y + 2, 27, 6, 0, 0, Math.PI * 2);
  context.fill();

  const spool = context.createLinearGradient(station.x - 13, 0, station.x + 13, 0);
  spool.addColorStop(0, "#99734d");
  spool.addColorStop(0.5, "#d5b17a");
  spool.addColorStop(1, "#896a49");
  context.fillStyle = spool;
  context.strokeStyle = "#73583f";
  context.lineWidth = 1.5;
  context.fillRect(station.x - 13, station.y - 39 + bob, 26, 31);
  context.strokeRect(station.x - 13, station.y - 39 + bob, 26, 31);

  context.fillStyle = "#d7bb8d";
  context.beginPath();
  context.ellipse(station.x, station.y - 39 + bob, 17, 5, 0, 0, Math.PI * 2);
  context.ellipse(station.x, station.y - 8 + bob, 17, 5, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#806345";
  context.lineWidth = 1.2;
  context.stroke();

  context.strokeStyle = "rgb(244 222 177 / 78%)";
  context.lineWidth = 1.5;
  for (let wrap = 0; wrap < 4; wrap += 1) {
    const y = station.y - 34 + wrap * 6 + bob;
    context.beginPath();
    context.moveTo(station.x - 11, y);
    context.lineTo(station.x + 11, y);
    context.stroke();
  }

  const connections = state.connections.slice(-20);
  connections.forEach((connection, index) => {
    drawConnection(context, station, connection, index);
  });

  ["A", "B"].forEach((node) => {
    const position = getNodePosition(station, node);
    const selected = active && state.selectedNode === node;
    context.fillStyle = selected ? "#f5d394" : "#eef1d8";
    context.strokeStyle = selected ? "#fff0c8" : "#527f73";
    context.lineWidth = selected ? 2.5 : 1.5;
    context.beginPath();
    context.arc(position.x, position.y + bob, selected ? 7 : 6, 0, Math.PI * 2);
    context.fill();
    context.stroke();

    context.fillStyle = "#eff8e9";
    context.font = "600 8px Consolas, monospace";
    context.textAlign = "center";
    context.fillText(node, position.x, position.y - 11 + bob);
  });

  if (state.completed) {
    context.fillStyle = "#d5f0d7";
    context.font = "600 9px Consolas, monospace";
    context.textAlign = "center";
    context.fillText("PATTERN COMPLETE", station.x, station.y - 66 + bob);
  } else if (active) {
    context.fillStyle = "#fff1c8";
    context.font = "600 8px Consolas, monospace";
    context.textAlign = "center";
    context.fillText("WINDING THREAD", station.x, station.y - 66 + bob);
  } else if (isNearby) {
    context.fillStyle = "#fff1c8";
    context.font = "600 9px Consolas, monospace";
    context.textAlign = "center";
    context.fillText("E  ·  WIND THREAD", station.x, station.y - 66 + bob);
  }
}

window.Tidepool.BobbinSystem = class BobbinSystem {
  constructor() {
    this.session = null;
    this.level = null;
    this.spool = null;
  }

  startLevel(level) {
    this.session = null;
    this.level = level;
    this.spool = new window.Tidepool.SpoolMeter(level.spoolSettings);
    level.bobbinStations.forEach((station) => {
      delete station.progressState;
    });
  }

  getSpoolStatus() {
    return this.spool ? this.spool.getStatus() : null;
  }

  restoreEnergy(amount) {
    return this.spool ? this.spool.restoreEnergy(amount) : 0;
  }

  update(deltaSeconds, winding) {
    if (!this.spool) {
      return null;
    }

    const activeWinding = Boolean(
      winding && this.session && !this.session.state.completed
    );
    const wasOverheated = this.spool.overheated;
    this.spool.update(deltaSeconds, activeWinding);

    let windResult = null;
    if (activeWinding && this.spool.canWind()) {
      windResult = this.wind();
    }

    const overheatChanged = wasOverheated !== this.spool.overheated;
    if (overheatChanged && this.session && !this.session.state.completed) {
      const { state } = this.session;
      state.feedback = this.spool.overheated
        ? "Spool overheated! Let it cool before winding again."
        : "Spool cooled down. Winding is ready.";
      state.feedbackType = this.spool.overheated ? "warning" : "neutral";
    }

    return {
      status: this.getSpoolStatus(),
      windResult,
      overheatChanged
    };
  }

  enter(level, player) {
    if (this.session) {
      return this.session;
    }
    if (!this.spool || this.level !== level) {
      this.startLevel(level);
    }

    let nearestStation = null;
    let nearestDistance = Infinity;
    for (const station of level.bobbinStations) {
      const distance = Math.hypot(player.x - station.x, player.y - station.y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestStation = station;
      }
    }

    if (!nearestStation || nearestDistance > nearestStation.interactionRadius) {
      return null;
    }

    const state = createStationState(nearestStation);
    if (state.completed) {
      state.feedback = "This bobbin is complete. Its pattern is safely wound.";
      state.feedbackType = "complete";
    }
    this.session = {
      level,
      station: nearestStation,
      state
    };
    return this.session;
  }

  exit() {
    this.session = null;
  }

  selectNode(node) {
    if (!this.session || this.session.state.completed || !["A", "B"].includes(node)) {
      return false;
    }

    this.session.state.selectedNode = node;
    this.session.state.feedback = `Node ${node} selected. Press Space to wind.`;
    this.session.state.feedbackType = "neutral";
    return true;
  }

  wind() {
    if (!this.session) {
      return null;
    }

    const { station, state } = this.session;
    if (state.completed) {
      return { correct: false, complete: true, state };
    }

    const spoolResult = this.spool.consumeWind();
    if (spoolResult.gameOver) {
      return { ...spoolResult, state };
    }
    if ((spoolResult.overheated && !spoolResult.accepted) || spoolResult.rateLimited) {
      state.feedback = spoolResult.overheated
        ? "Spool overheated! Let it cool before winding again."
        : "Give the spool a moment before winding again.";
      state.feedbackType = spoolResult.overheated ? "warning" : "neutral";
      return { ...spoolResult, state };
    }

    const expected = station.targetPattern[state.progress];
    const selected = state.selectedNode;
    const correct = selected === expected;
    state.connections.push({
      from: state.currentNode,
      to: selected,
      correct
    });

    if (correct) {
      state.correctCount += 1;
      state.currentNode = selected;
      state.progress += 1;
      state.feedback = state.progress === station.targetPattern.length
        ? "Perfect winding! The target pattern is complete."
        : `Good connection. Next anchor: Node ${station.targetPattern[state.progress]}.`;
      state.feedbackType = state.progress === station.targetPattern.length
        ? "complete"
        : "correct";
    } else {
      state.incorrectCount += 1;
      state.feedback = `Tangled thread! The pattern calls for Node ${expected}. Try again.`;
      state.feedbackType = "incorrect";
    }

    if (state.progress === station.targetPattern.length) {
      state.completed = true;
    }

    return {
      ...spoolResult,
      correct,
      complete: state.completed,
      expected,
      selected,
      state
    };
  }

  draw(context, level, player, timeSeconds, active) {
    for (const station of level.bobbinStations) {
      const distance = Math.hypot(player.x - station.x, player.y - station.y);
      drawBobbin(
        context,
        station,
        timeSeconds,
        active && distance <= station.interactionRadius,
        Boolean(this.session && this.session.station === station)
      );
    }
  }
};

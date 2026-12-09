window.Tidepool = window.Tidepool || {};

function createTideFeatures(number, stationX, width, groundY, settings) {
  const leftMinX = Math.max(62, stationX - 320);
  const leftMaxX = Math.max(leftMinX + 110, stationX - 140);
  const rightMinX = Math.min(width - 240, stationX + 120);
  const rightMaxX = Math.min(width - 62, stationX + 300);
  const eddyMinX = Math.max(48, stationX - 145);
  const eddyMaxX = Math.min(width - 48, stationX + 65);

  return {
    settings,
    currents: [
      {
        id: `level-${number}-current-left`,
        x: (leftMinX + leftMaxX) / 2,
        y: groundY - 103,
        width: 112,
        height: 28,
        minX: leftMinX,
        maxX: leftMaxX,
        direction: number % 2 === 0 ? -1 : 1
      },
      {
        id: `level-${number}-current-right`,
        x: (rightMinX + rightMaxX) / 2,
        y: groundY - 92,
        width: 98,
        height: 28,
        minX: rightMinX,
        maxX: rightMaxX,
        direction: number % 2 === 0 ? 1 : -1
      }
    ],
    eddies: [
      {
        id: `level-${number}-eddy`,
        x: (eddyMinX + eddyMaxX) / 2,
        y: groundY - 115,
        radius: 25,
        minX: eddyMinX,
        maxX: eddyMaxX,
        direction: number % 2 === 0 ? -1 : 1
      }
    ],
    spools: [
      {
        id: `level-${number}-spool-left`,
        x: Math.max(30, stationX - 180),
        y: groundY - 22,
        radius: 13,
        energyAmount: settings.pickupEnergy
      },
      {
        id: `level-${number}-spool-right`,
        x: Math.min(width - 30, stationX + 180),
        y: groundY - 22,
        radius: 13,
        energyAmount: settings.pickupEnergy
      }
    ]
  };
}

function createLevel(number, name, stationX, targetPattern, spoolSettings, tideSettings) {
  const width = 960;
  const height = 540;
  const groundY = 500;
  const platforms = [
    { x: 0, y: groundY, width, height: height - groundY, kind: "ground" },
    { x: 220, y: 425, width: 165, height: 17, kind: "shelf" },
    { x: 545, y: 382, width: 145, height: 17, kind: "shelf" }
  ];
  const obstacles = [
    { x: 100, y: 472, width: 60, height: 28, kind: "rock" },
    { x: 802, y: 458, width: 66, height: 42, kind: "rock" }
  ];

  return {
    number,
    name,
    width,
    height,
    gravity: 1450,
    groundY,
    bounds: { left: 0, right: width, top: 0, bottom: height },
    playerStart: { x: 480, y: groundY },
    spoolSettings,
    tide: createTideFeatures(number, stationX, width, groundY, tideSettings),
    platforms,
    obstacles,
    colliders: [...platforms, ...obstacles],
    bobbinStations: [
      {
        id: `level-${number}-bobbin`,
        label: "Tidepool Bobbin",
        x: stationX,
        y: groundY,
        interactionRadius: 115,
        targetPattern
      }
    ]
  };
}

window.Tidepool.levels = [
  createLevel(1, "First Light", 560, ["B", "A", "B", "A"], {
    energyCapacity: 100,
    startingEnergy: 100,
    energyPerWind: 8,
    initialTemperature: 24,
    maxTemperature: 100,
    heatPerWind: 12,
    heatPerSecond: 22,
    coolPerSecond: 18,
    overheatThreshold: 82,
    recoveryTemperature: 46,
    windInterval: 0.35
  }, {
    currentSpeed: 64,
    eddySpeed: 35,
    pickupEnergy: 18
  }),
  createLevel(2, "Shellsong Cove", 395, ["A", "B", "A", "A", "B"], {
    energyCapacity: 115,
    startingEnergy: 115,
    energyPerWind: 8,
    initialTemperature: 22,
    maxTemperature: 100,
    heatPerWind: 13,
    heatPerSecond: 20,
    coolPerSecond: 19,
    overheatThreshold: 84,
    recoveryTemperature: 44,
    windInterval: 0.38
  }, {
    currentSpeed: 72,
    eddySpeed: 39,
    pickupEnergy: 20
  }),
  createLevel(3, "Kelp Garden", 565, ["B", "B", "A", "B", "A", "A"], {
    energyCapacity: 130,
    startingEnergy: 120,
    energyPerWind: 10,
    initialTemperature: 26,
    maxTemperature: 100,
    heatPerWind: 14,
    heatPerSecond: 24,
    coolPerSecond: 20,
    overheatThreshold: 86,
    recoveryTemperature: 48,
    windInterval: 0.34
  }, {
    currentSpeed: 82,
    eddySpeed: 44,
    pickupEnergy: 22
  }),
  createLevel(4, "Moonlit Inlet", 415, ["A", "A", "B", "A", "B", "B"], {
    energyCapacity: 110,
    startingEnergy: 90,
    energyPerWind: 9,
    initialTemperature: 23,
    maxTemperature: 100,
    heatPerWind: 15,
    heatPerSecond: 23,
    coolPerSecond: 21,
    overheatThreshold: 83,
    recoveryTemperature: 45,
    windInterval: 0.4
  }, {
    currentSpeed: 92,
    eddySpeed: 50,
    pickupEnergy: 24
  }),
  createLevel(5, "The Far Tide", 545, ["B", "A", "A", "B", "B", "A", "B"], {
    energyCapacity: 150,
    startingEnergy: 130,
    energyPerWind: 10,
    initialTemperature: 25,
    maxTemperature: 100,
    heatPerWind: 16,
    heatPerSecond: 25,
    coolPerSecond: 22,
    overheatThreshold: 88,
    recoveryTemperature: 48,
    windInterval: 0.32
  }, {
    currentSpeed: 104,
    eddySpeed: 56,
    pickupEnergy: 26
  })
];
window.Tidepool.startingLevel = window.Tidepool.levels[0];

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

function drawShelf(context, shelf) {
  const gradient = context.createLinearGradient(0, shelf.y, 0, shelf.y + shelf.height);
  gradient.addColorStop(0, "#d5bc8a");
  gradient.addColorStop(1, "#9d875f");
  context.fillStyle = gradient;
  context.strokeStyle = "#806f53";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(shelf.x, shelf.y + shelf.height);
  context.lineTo(shelf.x + 2, shelf.y + 6);
  context.quadraticCurveTo(shelf.x + 7, shelf.y, shelf.x + 16, shelf.y + 1);
  context.lineTo(shelf.x + shelf.width - 15, shelf.y + 1);
  context.quadraticCurveTo(
    shelf.x + shelf.width - 4,
    shelf.y,
    shelf.x + shelf.width,
    shelf.y + 7
  );
  context.lineTo(shelf.x + shelf.width - 3, shelf.y + shelf.height);
  context.closePath();
  context.fill();
  context.stroke();

  context.strokeStyle = "rgb(255 242 205 / 72%)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(shelf.x + 10, shelf.y + 3);
  context.lineTo(shelf.x + shelf.width - 12, shelf.y + 3);
  context.stroke();
}

function drawRock(context, rock) {
  context.fillStyle = "#a59068";
  context.strokeStyle = "#78694f";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(rock.x, rock.y + rock.height);
  context.lineTo(rock.x + 2, rock.y + rock.height * 0.48);
  context.quadraticCurveTo(
    rock.x + 4,
    rock.y + 3,
    rock.x + rock.width * 0.34,
    rock.y + 2
  );
  context.quadraticCurveTo(
    rock.x + rock.width * 0.67,
    rock.y - 2,
    rock.x + rock.width - 3,
    rock.y + rock.height * 0.38
  );
  context.lineTo(rock.x + rock.width, rock.y + rock.height);
  context.closePath();
  context.fill();
  context.stroke();

  context.fillStyle = "rgb(232 213 169 / 42%)";
  context.beginPath();
  context.ellipse(
    rock.x + rock.width * 0.34,
    rock.y + rock.height * 0.37,
    rock.width * 0.15,
    2,
    -0.2,
    0,
    Math.PI * 2
  );
  context.fill();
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

  level.platforms.forEach((platform) => {
    if (platform.kind === "shelf") {
      drawShelf(context, platform);
    }
  });
  level.obstacles.forEach((obstacle) => drawRock(context, obstacle));

  context.textAlign = "center";
  context.fillStyle = "rgb(239 255 239 / 90%)";
  context.font = "600 17px 'Segoe UI', sans-serif";
  context.fillText("A new tide is gathering", level.width / 2, level.height * 0.64);

  context.fillStyle = "rgb(227 248 233 / 72%)";
  context.font = "12px Consolas, monospace";
  context.fillText("YOUR TIDEPOOL AWAITS", level.width / 2, level.height * 0.64 + 24);
};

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

function createLevel(
  number,
  name,
  stationX,
  targetPattern,
  spoolSettings,
  tideSettings,
  presentation = {}
) {
  const width = 960;
  const height = 540;
  const groundY = 500;
  const platforms = [
    { x: 0, y: groundY, width, height: height - groundY, kind: "ground" },
    ...(presentation.platforms || [
      { x: 220, y: 425, width: 165, height: 17, kind: "shelf" },
      { x: 545, y: 382, width: 145, height: 17, kind: "shelf" }
    ])
  ];
  const obstacles = presentation.obstacles || [
    { x: 100, y: 472, width: 60, height: 28, kind: "rock" },
    { x: 802, y: 458, width: 66, height: 42, kind: "rock" }
  ];
  const bobbinStations = presentation.bobbinStations
    ? presentation.bobbinStations.map((station, index) => ({
      id: station.id || `level-${number}-bobbin-${index + 1}`,
      label: station.label || `Tidepool Bobbin ${index + 1}`,
      x: station.x,
      y: station.y === undefined ? groundY : station.y,
      interactionRadius: station.interactionRadius || 115,
      targetPattern: station.targetPattern
    }))
    : [
      {
        id: `level-${number}-bobbin`,
        label: presentation.stationLabel || "Tidepool Bobbin",
        x: stationX,
        y: groundY,
        interactionRadius: 115,
        targetPattern
      }
    ];
  const tide = createTideFeatures(number, stationX, width, groundY, tideSettings);
  if (presentation.eddies) {
    tide.eddies = presentation.eddies.map((eddy, index) => ({
      ...eddy,
      id: eddy.id || `level-${number}-eddy-${index + 1}`
    }));
  }
  if (presentation.spools) {
    tide.spools = presentation.spools.map((spool, index) => ({
      id: spool.id || `level-${number}-spool-${index + 1}`,
      x: spool.x,
      y: spool.y,
      radius: spool.radius || 13,
      energyAmount: spool.energyAmount || tideSettings.pickupEnergy
    }));
  }

  return {
    number,
    name,
    theme: presentation.theme || "coastal",
    objective: presentation.objective || "Complete the bobbin thread pattern.",
    tutorial: presentation.tutorial || null,
    completionOnBobbin: Boolean(presentation.completionOnBobbin),
    completionTitle: presentation.completionTitle || null,
    completionMessage: presentation.completionMessage || null,
    width,
    height,
    gravity: 1450,
    groundY,
    bounds: { left: 0, right: width, top: 0, bottom: height },
    playerStart: presentation.playerStart || { x: 480, y: groundY },
    spoolSettings,
    tide,
    platforms,
    obstacles,
    colliders: [...platforms, ...obstacles],
    bobbinStations
  };
}

window.Tidepool.levels = [
  createLevel(1, "Sheltered Cove", 560, ["B", "A", "B"], {
    energyCapacity: 100,
    startingEnergy: 100,
    energyPerWind: 6,
    initialTemperature: 22,
    maxTemperature: 100,
    heatPerWind: 8,
    heatPerSecond: 14,
    coolPerSecond: 22,
    overheatThreshold: 90,
    recoveryTemperature: 45,
    windInterval: 0.3
  }, {
    currentSpeed: 40,
    eddySpeed: 22,
    pickupEnergy: 20
  }, {
    theme: "sheltered-cove",
    playerStart: { x: 480, y: 500 },
    platforms: [
      { x: 250, y: 447, width: 115, height: 18, kind: "rock-platform" },
      { x: 700, y: 438, width: 110, height: 18, kind: "rock-platform" }
    ],
    obstacles: [
      { x: 330, y: 476, width: 44, height: 24, kind: "rock" },
      { x: 850, y: 468, width: 48, height: 32, kind: "rock" }
    ],
    stationLabel: "Cove Bobbin",
    objective: "WIND THE COVE PATTERN · B → A → B",
    completionOnBobbin: true,
    tutorial: {
      title: "Welcome to Sheltered Cove",
      steps: [
        "Move with ← / → or A / D. Press Space to hop over the little rock platforms.",
        "Press E near the Cove Bobbin. Follow the target: choose a node with ← / → or A / D, then press Space to wind.",
        "Wind the simple B → A → B pattern. Glowing thread spools are optional energy pickups. There are no enemies in this cove."
      ]
    }
  }),
  createLevel(2, "Eddy Crossing", 720, ["B", "A", "B", "A", "B"], {
    energyCapacity: 140,
    startingEnergy: 125,
    energyPerWind: 9,
    initialTemperature: 24,
    maxTemperature: 100,
    heatPerWind: 14,
    heatPerSecond: 21,
    coolPerSecond: 20,
    overheatThreshold: 86,
    recoveryTemperature: 46,
    windInterval: 0.38
  }, {
    currentSpeed: 84,
    eddySpeed: 46,
    pickupEnergy: 25
  }, {
    theme: "eddy-crossing",
    playerStart: { x: 105, y: 500 },
    platforms: [
      { x: 220, y: 433, width: 105, height: 18, kind: "rock-platform" },
      { x: 365, y: 359, width: 100, height: 18, kind: "rock-platform" },
      { x: 525, y: 419, width: 105, height: 18, kind: "rock-platform" },
      { x: 690, y: 344, width: 100, height: 18, kind: "rock-platform" },
      { x: 835, y: 412, width: 86, height: 18, kind: "rock-platform" }
    ],
    obstacles: [
      { x: 160, y: 473, width: 44, height: 27, kind: "rock" },
      { x: 476, y: 475, width: 52, height: 25, kind: "rock" },
      { x: 800, y: 472, width: 48, height: 28, kind: "rock" }
    ],
    objective: "WIND BOTH EDDY PATTERNS",
    completionOnBobbin: true,
    bobbinStations: [
      {
        id: "level-2-west-bobbin",
        label: "Outer Eddy Bobbin",
        x: 305,
        interactionRadius: 125,
        targetPattern: ["B", "A", "B", "B", "A"]
      },
      {
        id: "level-2-east-bobbin",
        label: "Crossing Bobbin",
        x: 740,
        interactionRadius: 125,
        targetPattern: ["A", "B", "A", "B", "A", "A"]
      }
    ]
  }),
  createLevel(3, "Moonlit Pools", 720, ["B", "A", "B", "A", "B", "B", "A", "B"], {
    energyCapacity: 170,
    startingEnergy: 160,
    energyPerWind: 9,
    initialTemperature: 25,
    maxTemperature: 100,
    heatPerWind: 15,
    heatPerSecond: 25,
    coolPerSecond: 22,
    overheatThreshold: 84,
    recoveryTemperature: 43,
    windInterval: 0.36
  }, {
    currentSpeed: 104,
    eddySpeed: 60,
    pickupEnergy: 24
  }, {
    theme: "moonlit-pools",
    playerStart: { x: 90, y: 500 },
    platforms: [
      { x: 190, y: 420, width: 96, height: 18, kind: "rock-platform" },
      { x: 340, y: 338, width: 92, height: 18, kind: "rock-platform" },
      { x: 495, y: 409, width: 96, height: 18, kind: "rock-platform" },
      { x: 650, y: 326, width: 98, height: 18, kind: "rock-platform" },
      { x: 820, y: 396, width: 100, height: 18, kind: "rock-platform" }
    ],
    obstacles: [
      { x: 135, y: 472, width: 47, height: 28, kind: "rock" },
      { x: 462, y: 474, width: 53, height: 26, kind: "rock" },
      { x: 780, y: 470, width: 50, height: 30, kind: "rock" }
    ],
    objective: "WIND BOTH MOON-TIDE PATTERNS",
    completionOnBobbin: true,
    bobbinStations: [
      {
        id: "level-3-west-bobbin",
        label: "Moon Pool Bobbin",
        x: 250,
        interactionRadius: 125,
        targetPattern: ["B", "A", "B", "A", "B", "B", "A", "B"]
      },
      {
        id: "level-3-east-bobbin",
        label: "Night Tide Bobbin",
        x: 745,
        interactionRadius: 125,
        targetPattern: ["A", "B", "B", "A", "B", "A", "B", "B", "A"]
      }
    ],
    spools: [
      { id: "level-3-high-spool-west", x: 387, y: 316, energyAmount: 24 },
      { id: "level-3-high-spool-east", x: 870, y: 374, energyAmount: 24 }
    ]
  }),
  createLevel(4, "Receding Tides", 720, ["B", "A", "B", "A", "B", "B", "A", "B", "A"], {
    energyCapacity: 190,
    startingEnergy: 180,
    energyPerWind: 9,
    initialTemperature: 26,
    maxTemperature: 100,
    heatPerWind: 16,
    heatPerSecond: 26,
    coolPerSecond: 21,
    overheatThreshold: 82,
    recoveryTemperature: 44,
    windInterval: 0.4
  }, {
    currentSpeed: 128,
    eddySpeed: 76,
    pickupEnergy: 24
  }, {
    theme: "receding-tides",
    playerStart: { x: 90, y: 500 },
    platforms: [
      {
        x: 180, y: 420, width: 96, height: 18, kind: "rock-platform",
        disappearsAfter: 3.2, warningDuration: 1.1, respawnAfter: 4.2
      },
      {
        x: 330, y: 335, width: 88, height: 18, kind: "rock-platform",
        disappearsAfter: 2.8, warningDuration: 1, respawnAfter: 4
      },
      {
        x: 485, y: 412, width: 92, height: 18, kind: "rock-platform",
        disappearsAfter: 2.9, warningDuration: 1, respawnAfter: 4.2
      },
      {
        x: 640, y: 322, width: 96, height: 18, kind: "rock-platform",
        disappearsAfter: 2.7, warningDuration: 1, respawnAfter: 3.8
      },
      {
        x: 805, y: 397, width: 102, height: 18, kind: "rock-platform",
        disappearsAfter: 3, warningDuration: 1, respawnAfter: 4
      }
    ],
    obstacles: [
      { x: 130, y: 472, width: 48, height: 28, kind: "rock" },
      { x: 455, y: 474, width: 54, height: 26, kind: "rock" },
      { x: 772, y: 470, width: 52, height: 30, kind: "rock" }
    ],
    objective: "WIND BOTH RECEDING-TIDE PATTERNS",
    completionOnBobbin: true,
    bobbinStations: [
      {
        id: "level-4-west-bobbin",
        label: "Low-Tide Bobbin",
        x: 245,
        interactionRadius: 125,
        targetPattern: ["B", "A", "B", "A", "B", "B", "A", "B", "A"]
      },
      {
        id: "level-4-east-bobbin",
        label: "Riptide Bobbin",
        x: 740,
        interactionRadius: 125,
        targetPattern: ["A", "B", "A", "B", "A", "B", "B", "A", "B", "A"]
      }
    ],
    spools: [
      { id: "level-4-single-spool", x: 688, y: 298, energyAmount: 24 }
    ]
  }),
  createLevel(5, "The Final Eddy", 860, [
    "B", "A", "A", "B", "B", "A", "B", "A",
    "A", "B", "A", "B", "B", "A", "A", "B"
  ], {
    energyCapacity: 230,
    startingEnergy: 190,
    energyPerWind: 10,
    initialTemperature: 28,
    maxTemperature: 100,
    heatPerWind: 14,
    heatPerSecond: 23,
    coolPerSecond: 20,
    overheatThreshold: 82,
    recoveryTemperature: 44,
    windInterval: 0.4
  }, {
    currentSpeed: 166,
    eddySpeed: 92,
    pickupEnergy: 30
  }, {
    theme: "the-final-eddy",
    playerStart: { x: 82, y: 500 },
    platforms: [
      {
        x: 190, y: 425, width: 82, height: 18, kind: "rock-platform",
        disappearsAfter: 2.7, warningDuration: 0.9, respawnAfter: 3.4
      },
      { x: 326, y: 346, width: 78, height: 18, kind: "rock-platform" },
      {
        x: 447, y: 406, width: 80, height: 18, kind: "rock-platform",
        disappearsAfter: 2.5, warningDuration: 0.9, respawnAfter: 3.2
      },
      { x: 574, y: 315, width: 76, height: 18, kind: "rock-platform" },
      {
        x: 691, y: 378, width: 78, height: 18, kind: "rock-platform",
        disappearsAfter: 2.4, warningDuration: 0.85, respawnAfter: 3.1
      },
      { x: 818, y: 286, width: 82, height: 18, kind: "rock-platform" }
    ],
    obstacles: [
      { x: 218, y: 474, width: 48, height: 26, kind: "rock" },
      { x: 456, y: 472, width: 54, height: 28, kind: "rock" },
      { x: 700, y: 472, width: 54, height: 28, kind: "rock" },
      { x: 900, y: 470, width: 46, height: 30, kind: "rock" }
    ],
    objective: "CONQUER THE FINAL EDDY · WIND ALL 16 THREAD STEPS",
    completionOnBobbin: true,
    completionTitle: "The Final Eddy Conquered!",
    completionMessage: "You mastered the fiercest tide and wound the final pattern. The whole coast glows in your wake!",
    bobbinStations: [
      {
        id: "level-5-final-bobbin",
        label: "Heart of the Final Eddy",
        x: 860,
        interactionRadius: 125,
        targetPattern: [
          "B", "A", "A", "B", "B", "A", "B", "A",
          "A", "B", "A", "B", "B", "A", "A", "B"
        ]
      }
    ],
    eddies: [
      {
        id: "level-5-west-eddy",
        x: 285,
        y: 378,
        radius: 25,
        minX: 185,
        maxX: 365,
        direction: 1
      },
      {
        id: "level-5-final-eddy",
        x: 570,
        y: 245,
        radius: 43,
        minX: 370,
        maxX: 785,
        minY: 170,
        maxY: 350,
        direction: -1,
        movementModes: [
          { duration: 4.5, xSpeed: 105, ySpeed: 0 },
          { duration: 3.5, xSpeed: 0, ySpeed: 92 },
          { duration: 4, xSpeed: 88, ySpeed: 72 }
        ]
      },
      {
        id: "level-5-east-eddy",
        x: 790,
        y: 365,
        radius: 27,
        minX: 700,
        maxX: 870,
        direction: -1
      }
    ],
    spools: [
      { id: "level-5-shore-spool", x: 110, y: 465, energyAmount: 30 },
      { id: "level-5-high-spool-west", x: 292, y: 316, energyAmount: 30 },
      { id: "level-5-high-spool-east", x: 797, y: 256, energyAmount: 30 }
    ]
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

function drawRockPlatform(context, platform, moonlit = false, timeSeconds = 0) {
  const warning = platform.disappearPhase === "warning";
  const warningPulse = 0.45 + Math.sin(timeSeconds * 16) ** 2 * 0.55;
  context.save();
  if (warning) {
    context.globalAlpha = 0.58 + warningPulse * 0.42;
    context.shadowColor = "#ffe4a6";
    context.shadowBlur = 12 * warningPulse;
  }

  const rock = context.createLinearGradient(0, platform.y, 0, platform.y + platform.height);
  rock.addColorStop(0, moonlit ? "#9299c0" : "#c2b58b");
  rock.addColorStop(0.5, moonlit ? "#69749f" : "#a49772");
  rock.addColorStop(1, moonlit ? "#414d79" : "#77785f");
  context.fillStyle = rock;
  context.strokeStyle = moonlit ? "#303b67" : "#686b58";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(platform.x, platform.y + platform.height);
  context.lineTo(platform.x + 5, platform.y + 7);
  context.quadraticCurveTo(
    platform.x + 11,
    platform.y - 2,
    platform.x + platform.width * 0.32,
    platform.y + 2
  );
  context.quadraticCurveTo(
    platform.x + platform.width * 0.68,
    platform.y - 3,
    platform.x + platform.width - 6,
    platform.y + 6
  );
  context.lineTo(platform.x + platform.width, platform.y + platform.height);
  context.closePath();
  context.fill();
  context.stroke();
  context.strokeStyle = moonlit
    ? "rgb(213 221 255 / 78%)"
    : "rgb(255 246 208 / 72%)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(platform.x + 12, platform.y + 4);
  context.quadraticCurveTo(
    platform.x + platform.width * 0.48,
    platform.y + 1,
    platform.x + platform.width - 15,
    platform.y + 5
  );
  context.stroke();
  if (warning) {
    context.shadowBlur = 0;
    context.globalAlpha = 0.45 + warningPulse * 0.55;
    context.fillStyle = "#e9a953";
    context.fillRect(
      platform.x + 4,
      platform.y + 3,
      platform.width - 8,
      platform.height - 6
    );
    context.strokeStyle = "#fff0bc";
    context.lineWidth = 2;
    context.setLineDash([5, 4]);
    context.strokeRect(
      platform.x + 2,
      platform.y + 2,
      platform.width - 4,
      platform.height - 4
    );
    context.setLineDash([]);
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(platform.x + platform.width * 0.38, platform.y + 3);
    context.lineTo(platform.x + platform.width * 0.46, platform.y + 8);
    context.lineTo(platform.x + platform.width * 0.42, platform.y + 12);
    context.moveTo(platform.x + platform.width * 0.46, platform.y + 8);
    context.lineTo(platform.x + platform.width * 0.54, platform.y + 5);
    context.stroke();
    context.globalAlpha = 0.45 + warningPulse * 0.55;
    context.textAlign = "center";
    context.font = "800 11px Consolas, monospace";
    context.shadowColor = "#ffc569";
    context.shadowBlur = 10 * warningPulse;
    const markerX = platform.x + platform.width / 2;
    const markerY = platform.y - 7;
    context.fillStyle = "#f3bd66";
    context.beginPath();
    context.moveTo(markerX, markerY - 9);
    context.lineTo(markerX - 9, markerY + 7);
    context.lineTo(markerX + 9, markerY + 7);
    context.closePath();
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = "#fff0bc";
    context.lineWidth = 1.2;
    context.stroke();
    context.fillStyle = "#59454c";
    context.fillText("!", markerX, markerY + 4);
  }
  context.restore();
}

function drawVanishedPlatform(context, platform, timeSeconds) {
  context.save();
  context.globalAlpha = 0.12 + (Math.sin(timeSeconds * 2 + platform.x) + 1) * 0.04;
  context.strokeStyle = "#ffe7b0";
  context.lineWidth = 2;
  context.setLineDash([6, 7]);
  context.strokeRect(
    platform.x + 3,
    platform.y + 5,
    platform.width - 6,
    platform.height - 7
  );
  context.setLineDash([]);
  context.restore();
}

function drawRetreatingWater(context, level, timeSeconds) {
  context.save();
  context.lineCap = "round";
  for (let band = 0; band < 5; band += 1) {
    const baseY = level.height * 0.79 + band * 12;
    context.beginPath();
    for (let x = 0; x <= level.width; x += 24) {
      const y = baseY
        + Math.sin(x * 0.017 + timeSeconds * 0.28 + band) * 3;
      if (x === 0) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    }
    context.strokeStyle = `rgb(207 220 213 / ${0.1 - band * 0.012})`;
    context.lineWidth = band === 0 ? 2 : 1;
    context.stroke();
  }
  context.restore();
}

function drawSun(context, x, y, radius) {
  const glow = context.createRadialGradient(x, y, radius * 0.4, x, y, radius * 3);
  glow.addColorStop(0, "rgb(255 234 164 / 36%)");
  glow.addColorStop(1, "rgb(255 234 164 / 0%)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(x, y, radius * 3, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "rgb(255 234 164 / 42%)";
  context.lineWidth = 2;
  for (let ray = 0; ray < 12; ray += 1) {
    const angle = ray * Math.PI / 6;
    context.beginPath();
    context.moveTo(
      x + Math.cos(angle) * radius * 1.25,
      y + Math.sin(angle) * radius * 1.25
    );
    context.lineTo(
      x + Math.cos(angle) * radius * 1.55,
      y + Math.sin(angle) * radius * 1.55
    );
    context.stroke();
  }

  const sun = context.createRadialGradient(
    x - radius * 0.3,
    y - radius * 0.35,
    1,
    x,
    y,
    radius
  );
  sun.addColorStop(0, "#fff6cb");
  sun.addColorStop(1, "#f2c879");
  context.fillStyle = sun;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

function drawMoon(context, x, y, radius) {
  const glow = context.createRadialGradient(x, y, radius * 0.25, x, y, radius * 4);
  glow.addColorStop(0, "rgb(208 218 255 / 42%)");
  glow.addColorStop(1, "rgb(155 167 255 / 0%)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(x, y, radius * 4, 0, Math.PI * 2);
  context.fill();

  const moon = context.createRadialGradient(
    x - radius * 0.3,
    y - radius * 0.35,
    1,
    x,
    y,
    radius
  );
  moon.addColorStop(0, "#fffdf2");
  moon.addColorStop(1, "#bac8f4");
  context.fillStyle = moon;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "rgb(119 135 190 / 20%)";
  context.beginPath();
  context.arc(x - radius * 0.25, y + radius * 0.05, radius * 0.18, 0, Math.PI * 2);
  context.arc(x + radius * 0.35, y - radius * 0.27, radius * 0.12, 0, Math.PI * 2);
  context.fill();
}

function drawStars(context, horizonY, timeSeconds) {
  for (let index = 0; index < 48; index += 1) {
    const x = (index * 173 + 41) % 960;
    const y = 8 + ((index * 67 + 19) % Math.max(1, horizonY - 16));
    const twinkle = 0.38 + (Math.sin(timeSeconds * 1.7 + index) + 1) * 0.2;
    const radius = index % 7 === 0 ? 1.5 : 0.7 + (index % 3) * 0.2;
    context.fillStyle = `rgb(229 234 255 / ${twinkle})`;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
}

function drawMoonlitReflection(context, x, horizonY, timeSeconds) {
  context.save();
  context.lineCap = "round";
  for (let band = 0; band < 15; band += 1) {
    const y = horizonY + 27 + band * 14;
    const width = 17 + (Math.sin(band * 1.9) + 1) * 17;
    const center = x + Math.sin(timeSeconds * 0.5 + band * 0.8) * (8 + band * 1.3);
    context.beginPath();
    context.moveTo(center - width / 2, y);
    context.quadraticCurveTo(center, y + Math.sin(timeSeconds + band) * 2, center + width / 2, y);
    context.strokeStyle = `rgb(222 224 255 / ${0.08 + (1 - band / 15) * 0.22})`;
    context.lineWidth = band % 4 === 0 ? 2 : 1;
    context.stroke();
  }
  context.restore();
}

function drawMoonlitPools(context, timeSeconds) {
  [
    { x: 118, y: 465, width: 43, height: 12 },
    { x: 431, y: 480, width: 54, height: 13 },
    { x: 777, y: 464, width: 48, height: 12 }
  ].forEach((pool, index) => {
    const glow = context.createRadialGradient(
      pool.x,
      pool.y,
      2,
      pool.x,
      pool.y,
      pool.width * 1.7
    );
    glow.addColorStop(0, "rgb(123 144 255 / 22%)");
    glow.addColorStop(1, "rgb(123 144 255 / 0%)");
    context.fillStyle = glow;
    context.beginPath();
    context.ellipse(pool.x, pool.y, pool.width * 1.7, pool.height * 2.4, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = index % 2 === 0
      ? "rgb(87 111 195 / 50%)"
      : "rgb(107 92 179 / 48%)";
    context.beginPath();
    context.ellipse(
      pool.x,
      pool.y + Math.sin(timeSeconds * 1.2 + index) * 1.2,
      pool.width,
      pool.height,
      -0.08,
      0,
      Math.PI * 2
    );
    context.fill();
    context.strokeStyle = "rgb(211 221 255 / 76%)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.ellipse(pool.x - 3, pool.y - 1, pool.width * 0.72, pool.height * 0.55, -0.08, Math.PI, Math.PI * 1.82);
    context.stroke();
  });
}

function drawRock(context, rock, moonlit = false) {
  context.fillStyle = moonlit ? "#68749d" : "#a59068";
  context.strokeStyle = moonlit ? "#3d496f" : "#78694f";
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

  context.fillStyle = moonlit
    ? "rgb(207 215 255 / 38%)"
    : "rgb(232 213 169 / 42%)";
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

function drawDistantIslets(context, horizonY, moonlit = false) {
  context.fillStyle = moonlit ? "rgb(26 33 73 / 92%)" : "rgb(49 72 91 / 88%)";
  context.beginPath();
  context.moveTo(0, horizonY);
  context.lineTo(0, horizonY - 15);
  context.quadraticCurveTo(35, horizonY - 38, 76, horizonY - 13);
  context.quadraticCurveTo(115, horizonY - 3, 151, horizonY - 24);
  context.quadraticCurveTo(194, horizonY - 47, 237, horizonY - 8);
  context.lineTo(325, horizonY);
  context.lineTo(0, horizonY);
  context.closePath();
  context.fill();

  context.fillStyle = moonlit ? "rgb(40 43 90 / 84%)" : "rgb(58 82 96 / 78%)";
  context.beginPath();
  context.moveTo(641, horizonY);
  context.lineTo(681, horizonY - 12);
  context.quadraticCurveTo(719, horizonY - 43, 762, horizonY - 15);
  context.lineTo(808, horizonY - 4);
  context.quadraticCurveTo(861, horizonY - 35, 907, horizonY - 18);
  context.lineTo(960, horizonY - 8);
  context.lineTo(960, horizonY);
  context.closePath();
  context.fill();
}

window.Tidepool.drawLevel = function drawLevel(context, level, timeSeconds = 0) {
  const shelteredCove = level.theme === "sheltered-cove";
  const eddyCrossing = level.theme === "eddy-crossing";
  const moonlitPools = level.theme === "moonlit-pools";
  const recedingTides = level.theme === "receding-tides";
  const finalEddy = level.theme === "the-final-eddy";
  const horizonY = shelteredCove
    ? 138
    : eddyCrossing
      ? 132
      : moonlitPools
        ? 128
        : recedingTides
          ? 124
          : finalEddy
            ? 126
            : 0;
  const sand = context.createLinearGradient(0, level.height * 0.68, 0, level.height);
  sand.addColorStop(
    0,
    shelteredCove
      ? "#f2dca6"
      : eddyCrossing
        ? "#d5c6a4"
        : moonlitPools
          ? "#545d83"
          : recedingTides
            ? "#d4c29f"
            : finalEddy
              ? "#777c88"
              : "#e5d3a5"
  );
  sand.addColorStop(
    1,
    shelteredCove
      ? "#d4bd86"
      : eddyCrossing
        ? "#a99d83"
        : moonlitPools
          ? "#303a64"
          : recedingTides
            ? "#938b7b"
            : finalEddy
              ? "#414c5b"
              : "#c4ae79"
  );
  context.fillStyle = sand;
  context.fillRect(0, 0, level.width, level.height);

  if (shelteredCove) {
    const sky = context.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, "#86cbd1");
    sky.addColorStop(1, "#f4d99b");
    context.fillStyle = sky;
    context.fillRect(0, 0, level.width, horizonY);
    drawSun(context, level.width * 0.82, 66, 21);
    context.fillStyle = "rgb(255 248 219 / 34%)";
    context.beginPath();
    context.ellipse(255, 68, 42, 8, 0, 0, Math.PI * 2);
    context.ellipse(278, 65, 24, 10, 0, 0, Math.PI * 2);
    context.ellipse(297, 69, 31, 7, 0, 0, Math.PI * 2);
    context.fill();
  } else if (eddyCrossing) {
    const sky = context.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, "#526d88");
    sky.addColorStop(0.65, "#b47f83");
    sky.addColorStop(1, "#f1bd86");
    context.fillStyle = sky;
    context.fillRect(0, 0, level.width, horizonY);
    drawDistantIslets(context, horizonY);
    drawSun(context, level.width * 0.2, horizonY - 4, 17);
  } else if (moonlitPools) {
    const sky = context.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, "#111735");
    sky.addColorStop(0.58, "#292b60");
    sky.addColorStop(1, "#65558a");
    context.fillStyle = sky;
    context.fillRect(0, 0, level.width, horizonY);
    drawStars(context, horizonY, timeSeconds);
    drawDistantIslets(context, horizonY, true);
    drawMoon(context, level.width * 0.79, 49, 19);
  } else if (recedingTides) {
    const sky = context.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, "#50647a");
    sky.addColorStop(0.58, "#a17f83");
    sky.addColorStop(1, "#e4b98e");
    context.fillStyle = sky;
    context.fillRect(0, 0, level.width, horizonY);
    drawDistantIslets(context, horizonY);
    drawSun(context, level.width * 0.76, 63, 18);
  } else if (finalEddy) {
    const sky = context.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, "#111a32");
    sky.addColorStop(0.52, "#593b5b");
    sky.addColorStop(1, "#e07f6d");
    context.fillStyle = sky;
    context.fillRect(0, 0, level.width, horizonY);
    drawDistantIslets(context, horizonY, true);
    drawSun(context, level.width * 0.52, horizonY - 5, 23);
    context.save();
    context.globalAlpha = 0.22;
    context.strokeStyle = "#f4b39a";
    context.lineWidth = 12;
    context.lineCap = "round";
    for (let band = 0; band < 3; band += 1) {
      const y = 31 + band * 18 + Math.sin(timeSeconds * 0.2 + band) * 4;
      context.beginPath();
      context.moveTo(90 + band * 70, y);
      context.bezierCurveTo(260, y - 16, 410, y + 13, 566, y - 2);
      context.bezierCurveTo(700, y - 14, 810, y + 10, 900, y - 3);
      context.stroke();
    }
    context.restore();
  }

  const ocean = context.createLinearGradient(
    0,
    horizonY,
    0,
    level.height * 0.78
  );
  ocean.addColorStop(
    0,
    shelteredCove
      ? "#36a0b0"
      : eddyCrossing
        ? "#285e80"
        : moonlitPools
          ? "#1d2852"
          : recedingTides
            ? "#22516b"
            : finalEddy
              ? "#122b4b"
              : "#126080"
  );
  ocean.addColorStop(
    0.48,
    shelteredCove
      ? "#35b3a9"
      : eddyCrossing
        ? "#247d91"
        : moonlitPools
          ? "#293d70"
          : recedingTides
            ? "#3d7e88"
            : finalEddy
              ? "#205c76"
              : "#16849a"
  );
  ocean.addColorStop(
    1,
    shelteredCove
      ? "#67c8ab"
      : eddyCrossing
        ? "#55a99c"
        : moonlitPools
          ? "#3d5c82"
          : recedingTides
            ? "#83a092"
            : finalEddy
              ? "#57a79d"
              : "#42b7a8"
  );
  context.fillStyle = ocean;
  context.beginPath();
  context.moveTo(0, horizonY);
  context.lineTo(level.width, horizonY);
  context.lineTo(level.width, shorelineY(level.width, timeSeconds, level.height));
  for (let x = level.width; x >= 0; x -= 12) {
    context.lineTo(x, shorelineY(x, timeSeconds, level.height));
  }
  context.closePath();
  context.fill();

  if (moonlitPools) {
    drawMoonlitReflection(context, level.width * 0.79, horizonY, timeSeconds);
  }

  const light = context.createRadialGradient(
    level.width * (
      shelteredCove
        ? 0.6
        : eddyCrossing
          ? 0.72
          : moonlitPools || recedingTides
            ? 0.79
            : finalEddy
              ? 0.52
              : 0.38
    ),
    level.height * (
      shelteredCove ? 0.48 : eddyCrossing ? 0.5 : moonlitPools || finalEddy ? 0.48 : 0.42
    ),
    12,
    level.width * (
      shelteredCove
        ? 0.6
        : eddyCrossing
          ? 0.72
          : moonlitPools || recedingTides
            ? 0.79
            : finalEddy
              ? 0.52
              : 0.38
    ),
    level.height * (
      shelteredCove ? 0.48 : eddyCrossing ? 0.5 : moonlitPools || finalEddy ? 0.48 : 0.42
    ),
    level.width * 0.58
  );
  light.addColorStop(
    0,
    shelteredCove
      ? "rgb(255 243 186 / 21%)"
      : eddyCrossing
        ? "rgb(171 216 234 / 19%)"
        : moonlitPools
          ? "rgb(168 174 255 / 27%)"
          : recedingTides
            ? "rgb(250 210 166 / 19%)"
            : finalEddy
              ? "rgb(255 177 143 / 23%)"
              : "rgb(146 235 207 / 17%)"
  );
  light.addColorStop(
    1,
    moonlitPools
      ? "rgb(168 174 255 / 0%)"
      : recedingTides
        ? "rgb(250 210 166 / 0%)"
        : finalEddy
          ? "rgb(255 177 143 / 0%)"
          : "rgb(146 235 207 / 0%)"
  );
  context.fillStyle = light;
  context.fillRect(
    0,
    horizonY,
    level.width,
    level.height * 0.76 - horizonY
  );

  context.lineCap = "round";
  for (let row = 0; row < 6; row += 1) {
    const baseY = horizonY
      + (shelteredCove
        ? 36
        : eddyCrossing
          ? 42
          : moonlitPools
            ? 35
            : recedingTides
              ? 44
              : 58)
      + row * (shelteredCove ? 43 : eddyCrossing ? 47 : moonlitPools ? 46 : 48);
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
    context.strokeStyle = moonlitPools
      ? `rgb(202 209 255 / ${0.1 + row * 0.01})`
      : recedingTides
        ? `rgb(220 240 235 / ${0.1 + row * 0.008})`
        : finalEddy
          ? `rgb(255 221 202 / ${0.12 + row * 0.01})`
          : `rgb(220 250 235 / ${0.08 + row * 0.008})`;
    context.lineWidth = row % 2 === 0 ? 1.5 : 1;
    context.stroke();
  }

  traceShoreline(context, level, timeSeconds, 8);
  context.strokeStyle = moonlitPools
    ? "rgb(192 201 255 / 36%)"
    : recedingTides
      ? "rgb(231 237 225 / 32%)"
      : "rgb(250 248 220 / 27%)";
  context.lineWidth = 14;
  context.stroke();
  traceShoreline(context, level, timeSeconds);
  context.strokeStyle = moonlitPools
    ? "rgb(224 227 255 / 86%)"
    : recedingTides
      ? "rgb(244 244 222 / 86%)"
      : "rgb(255 255 232 / 82%)";
  context.lineWidth = 3;
  context.stroke();

  context.fillStyle = moonlitPools
    ? "rgb(213 220 255 / 32%)"
    : recedingTides
      ? "rgb(230 239 223 / 30%)"
      : "rgb(255 250 223 / 27%)";
  for (let index = 0; index < 18; index += 1) {
    const x = (index * 173 + 61) % level.width;
    const y = shorelineY(x, timeSeconds, level.height) + 35 + (index % 4) * 24;
    context.beginPath();
    context.ellipse(x, y, 2 + index % 3, 1 + index % 2, 0, 0, Math.PI * 2);
    context.fill();
  }

  if (recedingTides) {
    drawRetreatingWater(context, level, timeSeconds);
  } else if (finalEddy) {
    context.save();
    context.globalAlpha = 0.32;
    context.strokeStyle = "#b8ecdf";
    context.lineWidth = 2;
    for (let band = 0; band < 7; band += 1) {
      const y = 178 + band * 21;
      const phase = timeSeconds * (0.32 + band * 0.025);
      context.beginPath();
      context.moveTo(0, y + Math.sin(phase) * 5);
      context.bezierCurveTo(
        level.width * 0.28, y - 9 + Math.cos(phase) * 7,
        level.width * 0.66, y + 10 + Math.sin(phase) * 6,
        level.width, y - 3
      );
      context.stroke();
    }
    context.restore();
  }

  if (shelteredCove) {
    [
      { x: 150, y: 465, width: 43, height: 11 },
      { x: 444, y: 486, width: 55, height: 10 },
      { x: 785, y: 470, width: 49, height: 12 }
    ].forEach((pool, index) => {
      context.fillStyle = index % 2 === 0
        ? "rgb(58 177 174 / 42%)"
        : "rgb(64 174 181 / 35%)";
      context.beginPath();
      context.ellipse(pool.x, pool.y, pool.width, pool.height, -0.08, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgb(230 255 224 / 72%)";
      context.lineWidth = 1.5;
      context.beginPath();
      context.ellipse(
        pool.x - 3,
        pool.y - 1,
        pool.width * 0.75,
        pool.height * 0.58,
        -0.08,
        Math.PI,
        Math.PI * 1.8
      );
      context.stroke();
    });
  } else if (moonlitPools) {
    drawMoonlitPools(context, timeSeconds);
  }

  level.platforms.forEach((platform) => {
    if (platform.active === false) {
      drawVanishedPlatform(context, platform, timeSeconds);
      return;
    }
    if (platform.kind === "shelf") {
      drawShelf(context, platform);
    } else if (platform.kind === "rock-platform") {
      drawRockPlatform(context, platform, moonlitPools || finalEddy, timeSeconds);
    }
  });
  level.obstacles.forEach((obstacle) => drawRock(context, obstacle, moonlitPools));

  context.textAlign = "center";
  context.fillStyle = shelteredCove
    ? "#fff9e2"
    : eddyCrossing
      ? "#f8e6d3"
      : moonlitPools
        ? "#e3e5ff"
        : recedingTides
          ? "#fff0d4"
          : finalEddy
            ? "#fff0e7"
            : "rgb(239 255 239 / 90%)";
  context.font = "600 17px 'Segoe UI', sans-serif";
  context.fillText(
    shelteredCove
      ? "Sheltered Cove"
      : eddyCrossing
        ? "Eddy Crossing"
        : moonlitPools
          ? "Moonlit Pools"
          : recedingTides
            ? "Receding Tides"
            : finalEddy
              ? "The Final Eddy"
              : "A new tide is gathering",
    level.width / 2,
    level.height * 0.64
  );

  context.fillStyle = shelteredCove
    ? "rgb(255 249 226 / 82%)"
    : eddyCrossing
      ? "rgb(247 223 205 / 78%)"
      : moonlitPools
        ? "rgb(207 215 255 / 82%)"
        : recedingTides
          ? "rgb(250 232 202 / 82%)"
          : "rgb(227 248 233 / 72%)";
  context.font = "12px Consolas, monospace";
  context.fillText(
    shelteredCove
      ? "YOUR FIRST BOBBIN AWAITS"
      : eddyCrossing
        ? "THREAD BETWEEN THE EDDIES"
        : moonlitPools
          ? "FOLLOW THE SILVER TIDE"
          : recedingTides
            ? "THE SHALLOWS ARE FALLING AWAY"
            : finalEddy
              ? "ONE LAST THREAD AGAINST THE TEMPEST"
              : "YOUR TIDEPOOL AWAITS",
    level.width / 2,
    level.height * 0.64 + 24
  );
};

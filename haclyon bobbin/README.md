# TIDEPOOL-EDDY

TIDEPOOL-EDDY is a small 2D coastal platformer made with HTML, CSS, vanilla JavaScript, and the HTML5 Canvas. Explore five tidepool levels, avoid currents and eddies, collect thread spools, and wind each bobbin's target pattern.

## Objective

Reach the bobbin stations and complete their displayed thread patterns. Move and jump across the shoreline, avoid hazards, and collect glowing spools to restore energy. Winding consumes energy and heats the spool, so pause between winding bursts if it overheats. Complete each level's bobbin objective to unlock the next shoreline.

## Levels

1. **Sheltered Cove** — A sunny introductory tidepool with simple platforms, a short bobbin pattern, tutorial guidance, and no enemies.
2. **Eddy Crossing** — Rocky jumps, moving currents, collectibles, and two bobbin patterns.
3. **Moonlit Pools** — A blue-purple night setting, moving moon-tide hazards, challenging platforms, and two longer patterns.
4. **Receding Tides** — Faster currents, warning and disappearing platforms, fewer spool pickups, and two demanding patterns.
5. **The Final Eddy** — A dramatic final challenge combining hazards and disappearing platforms, ending with a 16-step bobbin pattern and a special victory screen.

## Controls

| Input | Action |
| --- | --- |
| `←` / `→` or `A` / `D` | Move; choose a bobbin anchor while winding |
| `Space` | Jump; wind the selected thread connection at a bobbin |
| `E` | Enter or leave a nearby bobbin station |
| `Escape` | Pause or resume |
| Mouse | Use menu, pause, and on-screen bobbin controls |

During the Level 1 tutorial, press `Enter` or `Space` to begin exploring.

## Features

- Responsive 16:9 canvas with five distinct coastal environments.
- Platforming, jumping, collision detection, moving currents and eddies, and collectible energy spools.
- Reusable two-node bobbin winding system with level-specific target patterns and visual feedback.
- Spool energy, temperature, overheating, and cooldown mechanics.
- Level unlocks, replay, scoring, per-level high scores, and three-star ratings.
- Pause, resume, restart, Game Over, level completion, and final Victory screens.
- Separate music and sound-effect controls, with preferences and progression saved in browser `localStorage`.
- Canvas-rendered game visuals and original sounds/music generated with the Web Audio API; no external asset or framework dependencies.

## Technologies

- **HTML5** provides the page structure and Canvas element.
- **CSS3** provides the responsive layout, interface, and overlays.
- **Vanilla JavaScript** implements the game loop, physics, levels, input, and progression.
- **Canvas 2D** renders the game world and its effects.
- **Web Audio API** generates audio after the player interacts with the page.
- **`localStorage`** saves progress, high scores, and audio preferences in the current browser.

## Run locally

No package installation or build step is required. From the project root, start a local static server:

```powershell
py -m http.server 8000
```

If the `py` launcher is unavailable, use:

```powershell
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in a browser. Stop the server with `Ctrl+C`. You can also open `index.html` directly, but a local server is recommended for consistent browser behavior and saved progress.

## Project structure

```text
TIDEPOOL-EDDY/
├── index.html
├── style.css
├── README.md
├── js/
│   ├── audio.js
│   ├── bobbins.js
│   ├── levels.js
│   ├── main.js
│   ├── physics.js
│   ├── platforms.js
│   ├── player.js
│   ├── spool.js
│   └── tide.js
├── assets/
│   ├── images/
│   │   └── .gitkeep
│   └── sounds/
│       └── .gitkeep
├── images/
│   ├── bobbin-winding.png
│   └── sheltered-cove-gameplay.png
├── levels/
│   └── .gitkeep
└── sounds/
    └── .gitkeep
```

The `assets/images/`, `assets/sounds/`, `levels/`, and `sounds/` folders are reserved for future files. At present, level definitions live in [js/levels.js](js/levels.js), game graphics are drawn on the canvas, and audio is generated in JavaScript.

## Screenshots

These are captures of the running game:

### Sheltered Cove gameplay

![Sheltered Cove gameplay](images/sheltered-cove-gameplay.png)

### Bobbin winding

![Cove Bobbin winding interface](images/bobbin-winding.png)

## Host on GitHub Pages

1. Ensure the project files, including `index.html`, are at the repository root.
2. On GitHub, open the repository's **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and the `/(root)` folder, then save.
5. After GitHub Pages finishes publishing, open the URL shown in the Pages settings. It will usually be `https://<username>.github.io/<repository>/`.

The game uses relative stylesheet and script paths, so it can be served from the repository root without a build step.

## Limitations

- Gameplay movement is keyboard-oriented; there are no dedicated touch movement controls.
- Progress, high scores, and audio preferences are local to the current browser and are not synchronized between devices.
- Game art and audio are generated at runtime; the reserved asset folders do not currently contain separate game art or sound files.
- The project is an entirely client-side static game and does not have an account system or online leaderboard.

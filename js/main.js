/**
 * Main entry point and requestAnimationFrame game loop for Mycelium Autoclave.
 */
(function () {
  "use strict";

  let canvas = null;
  let ctx = null;
  let lastTimestamp = 0;
  let fpsAccumulator = 0;
  let fpsFrames = 0;

  const hudElements = {
    level: null,
    objective: null,
    valves: null,
    pressure: null,
    moves: null,
    warning: null,
    fps: null,
  };

  /**
   * Initializes the canvas element and 2D rendering context.
   */
  function initCanvas() {
    canvas = document.getElementById("game-canvas");
    if (!canvas) {
      throw new Error("Game canvas element #game-canvas not found.");
    }
    canvas.width = GAME_CONFIG.CANVAS.WIDTH;
    canvas.height = GAME_CONFIG.CANVAS.HEIGHT;
    ctx = canvas.getContext("2d");
  }

  /**
   * Caches HUD DOM references.
   */
  function initHud() {
    hudElements.level = document.getElementById("hud-level");
    hudElements.objective = document.getElementById("hud-objective");
    hudElements.valves = document.getElementById("hud-valves");
    hudElements.pressure = document.getElementById("hud-pressure");
    hudElements.moves = document.getElementById("hud-moves");
    hudElements.warning = document.getElementById("hud-warning");
    hudElements.fps = document.getElementById("hud-fps");
  }

  /**
   * Synchronizes DOM HUD values with current gameState.
   */
  function syncHud() {
    if (hudElements.level) {
      hudElements.level.textContent = String(gameState.currentLevel);
    }
    if (hudElements.objective) {
      const done = trayManager.trays.filter((t) => t.sterilized).length;
      hudElements.objective.textContent = `${done}/${trayManager.trays.length}`;
    }
    if (hudElements.valves) {
      const open = valveManager.valves.filter((v) => v.isOpen).length;
      hudElements.valves.textContent = `${open}/${valveManager.valves.length}`;
    }
    if (hudElements.pressure) {
      hudElements.pressure.textContent = `${Math.round(gameState.pressure)}%`;
    }
    if (hudElements.moves) {
      hudElements.moves.textContent = String(gameState.movesRemaining);
    }
    if (hudElements.warning) {
      if (hazardManager.invulnTimer > 0) {
        hudElements.warning.textContent = "SPORE HIT!";
        hudElements.warning.className = "hud-warning warn-high";
      } else if (pressureSystem.status === "HIGH") {
        hudElements.warning.textContent = "OVERPRESSURE";
        hudElements.warning.className = "hud-warning warn-high";
      } else if (pressureSystem.status === "LOW") {
        hudElements.warning.textContent = "LOW PRESSURE";
        hudElements.warning.className = "hud-warning warn-low";
      } else {
        hudElements.warning.textContent = "SAFE";
        hudElements.warning.className = "hud-warning warn-safe";
      }
    }
    if (hudElements.fps) {
      hudElements.fps.textContent = String(gameState.fps);
    }
  }

  /**
   * Updates game logic for the current frame.
   * @param {number} dt - Clamped delta time in seconds.
   */
  function update(dt) {
    gameState.elapsedTime += dt;
    gameState.frameCount += 1;

    fpsAccumulator += dt;
    fpsFrames += 1;
    if (fpsAccumulator >= 0.5) {
      gameState.fps = Math.round(fpsFrames / fpsAccumulator);
      fpsAccumulator = 0;
      fpsFrames = 0;
    }

    camera.update(dt);
    world.update(dt);

    if (gameState.mode === GAME_STATE.PLAYING) {
      if (gameState.entities.player) {
        gameState.entities.player.update(dt);
        valveManager.update(dt, gameState.entities.player);
        hyphaeNetwork.update(dt, gameState.entities.player);
      }
      pressureSystem.update(dt);
      trayManager.update(dt);
      hazardManager.update(dt, gameState.entities.player);
      particleSystem.update(dt);
      checkLevelCompletion();
      checkLossCondition();
    }
    syncHud();
  }

  /**
   * Shows the Main Menu overlay on startup.
   */
  function showMainMenu() {
    gameState.mode = GAME_STATE.MENU;
    showOverlay(
      "MYCELIUM AUTOCLAVE",
      "Navigate the fungal chamber, balance steam valves within SAFE pressure (25%-85%), and sterilize all sealed trays.",
      "START EXPEDITION",
      () => {
        showLevelIntro(GAME_CONFIG.LEVELS.INITIAL);
      }
    );
  }

  /**
   * Shows the Level Introduction screen before gameplay begins.
   * @param {number} levelNum
   */
  function showLevelIntro(levelNum) {
    levelManager.loadLevel(levelNum);
    const data = levelManager.levels[levelNum];
    gameState.mode = GAME_STATE.PAUSED;
    showOverlay(
      data.name.toUpperCase(),
      `Trays: ${data.trays.length} | Move Budget: ${data.moveBudget} | Initial Pressure: ${data.initialPressure}%`,
      "BEGIN",
      () => {
        hideOverlay();
        gameState.mode = GAME_STATE.PLAYING;
      }
    );
  }

  /**
   * Toggles pause/resume state.
   */
  function togglePause() {
    if (gameState.mode === GAME_STATE.PLAYING) {
      gameState.mode = GAME_STATE.PAUSED;
      showOverlay("PAUSED", "Autoclave chamber suspended. Press ESC/P to resume or R to restart.", "RESUME", () => {
        hideOverlay();
        gameState.mode = GAME_STATE.PLAYING;
      });
    } else if (gameState.mode === GAME_STATE.PAUSED) {
      hideOverlay();
      gameState.mode = GAME_STATE.PLAYING;
    }
  }

  /**
   * Checks whether all sealed trays in the current level are sterilized.
   */
  function checkLevelCompletion() {
    if (trayManager.trays.length === 0) return;
    const allSterilized = trayManager.trays.every((t) => t.sterilized);
    if (!allSterilized) return;

    if (gameState.currentLevel < GAME_CONFIG.LEVELS.TOTAL) {
      gameState.mode = GAME_STATE.LEVEL_COMPLETE;
      showOverlay(
        "LEVEL 1 COMPLETE",
        `All trays sterilized! Score: ${gameState.score}`,
        "PROCEED TO LEVEL 2",
        () => {
          showLevelIntro(gameState.currentLevel + 1);
        }
      );
    } else {
      gameState.mode = GAME_STATE.WIN;
      showOverlay(
        "AUTOCLAVE MASTERED",
        `All chambers sterilized! Final Score: ${gameState.score}`,
        "PLAY AGAIN",
        restartGame
      );
    }
  }

  /**
   * Checks loss conditions (tray overpressure failure or out of moves).
   */
  function checkLossCondition() {
    const anyFailed = trayManager.trays.some((t) => t.failed);
    const outOfMoves =
      gameState.movesRemaining <= 0 && trayManager.trays.some((t) => !t.sterilized);

    if (anyFailed || outOfMoves) {
      gameState.mode = GAME_STATE.GAME_OVER;
      const reason = anyFailed
        ? "A sealed tray ruptured from overpressure!"
        : "Out of moves before sterilizing all trays!";
      showOverlay("STERILIZATION FAILED", `${reason} Score: ${gameState.score}`, "RESTART", restartGame);
    }
  }

  /**
   * Instantly restarts the game from Level 1.
   */
  function restartGame() {
    hideOverlay();
    resetGameState();
    pressureSystem.init();
    trayManager.init();
    levelManager.loadLevel(GAME_CONFIG.LEVELS.INITIAL);
    gameState.mode = GAME_STATE.PLAYING;
  }

  /**
   * Displays the UI overlay with a title, message, and action button.
   */
  function showOverlay(title, message, buttonText, onAction) {
    const overlay = document.getElementById("ui-overlay");
    if (!overlay) return;
    overlay.innerHTML = `
      <div class="overlay-card">
        <h2 class="overlay-title">${title}</h2>
        <p class="overlay-text">${message}</p>
        <button id="overlay-action-btn" class="overlay-btn">${buttonText}</button>
      </div>
    `;
    overlay.classList.remove("hidden");
    overlay.setAttribute("aria-hidden", "false");
    const btn = document.getElementById("overlay-action-btn");
    if (btn) {
      btn.addEventListener("click", onAction, { once: true });
    }
  }

  /**
   * Hides the UI overlay.
   */
  function hideOverlay() {
    const overlay = document.getElementById("ui-overlay");
    if (!overlay) return;
    overlay.classList.add("hidden");
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = "";
  }

  /**
   * Draws the autoclave chamber background grid.
   */
  function renderChamberGrid() {
    const { WIDTH, HEIGHT, GRID_SIZE } = GAME_CONFIG.CANVAS;
    ctx.strokeStyle = GAME_CONFIG.PALETTE.GRID_LINE;
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = 0; x <= WIDTH; x += GRID_SIZE) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, HEIGHT);
    }
    for (let y = 0; y <= HEIGHT; y += GRID_SIZE) {
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
    }
    ctx.stroke();
  }

  /**
   * Draws the foundation status readout on the canvas.
   */
  function renderChamberStatus() {
    const { WIDTH, HEIGHT } = GAME_CONFIG.CANVAS;
    const pulse = 0.65 + 0.35 * Math.sin(gameState.elapsedTime * 3);

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = "700 28px Consolas, monospace";
    ctx.fillStyle = GAME_CONFIG.PALETTE.TEXT_PRIMARY;
    ctx.fillText("MYCELIUM AUTOCLAVE", WIDTH / 2, HEIGHT / 2 - 18);

    ctx.font = "14px Consolas, monospace";
    ctx.fillStyle = `rgba(46, 230, 166, ${pulse.toFixed(2)})`;
    ctx.fillText(
      `CHAMBER ONLINE // STATE: ${gameState.mode} // LOOP ACTIVE`,
      WIDTH / 2,
      HEIGHT / 2 + 16
    );
    ctx.restore();
  }

  /**
   * Renders the current frame to the 2D canvas.
   */
  function render() {
    camera.apply(ctx);
    world.render(ctx);
    renderChamberGrid();
    platformManager.render(ctx);
    hyphaeNetwork.render(ctx, gameState.entities.player);
    trayManager.render(ctx);
    valveManager.render(ctx, gameState.entities.player);
    hazardManager.render(ctx);
    if (gameState.entities.player) {
      gameState.entities.player.render(ctx);
    }
    particleSystem.render(ctx);
    pressureSystem.render(ctx);
    levelManager.renderHint(ctx);
    renderChamberStatus();
    camera.reset(ctx);
  }

  /**
   * Main requestAnimationFrame loop.
   * @param {number} timestamp - High-resolution timestamp from requestAnimationFrame.
   */
  function gameLoop(timestamp) {
    if (!gameState.isRunning) {
      return;
    }

    if (lastTimestamp === 0) {
      lastTimestamp = timestamp;
    }

    const rawDelta = (timestamp - lastTimestamp) / 1000;
    const dt = Math.min(rawDelta, GAME_CONFIG.TIMING.MAX_DELTA_SEC);
    lastTimestamp = timestamp;

    update(dt);
    render();

    window.requestAnimationFrame(gameLoop);
  }

  /**
   * Initializes and starts the game foundation.
   */
  function initGame() {
    initCanvas();
    initHud();
    inputManager.init(canvas);
    resetGameState();
    world.init();
    platformManager.initDefaultPlatforms();
    hyphaeNetwork.init();
    valveManager.init();
    pressureSystem.init();
    trayManager.init();
    levelManager.loadLevel(GAME_CONFIG.LEVELS.INITIAL);
    showMainMenu();

    window.addEventListener("keydown", (e) => {
      audioManager.unlock();
      if (e.code === "Escape" || e.code === "KeyP") {
        togglePause();
      } else if (e.code === "KeyR" && gameState.mode !== GAME_STATE.MENU) {
        restartGame();
      }
    });

    gameState.isRunning = true;
    lastTimestamp = 0;
    window.requestAnimationFrame(gameLoop);
  }

  window.addEventListener("DOMContentLoaded", initGame);
})();

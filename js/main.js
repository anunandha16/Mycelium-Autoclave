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
    score: null,
    pressure: null,
    moves: null,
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
    hudElements.score = document.getElementById("hud-score");
    hudElements.pressure = document.getElementById("hud-pressure");
    hudElements.moves = document.getElementById("hud-moves");
    hudElements.fps = document.getElementById("hud-fps");
  }

  /**
   * Synchronizes DOM HUD values with current gameState.
   */
  function syncHud() {
    if (hudElements.level) {
      hudElements.level.textContent = String(gameState.currentLevel);
    }
    if (hudElements.score) {
      hudElements.score.textContent = String(gameState.score);
    }
    if (hudElements.pressure) {
      hudElements.pressure.textContent = `${Math.round(gameState.pressure)}%`;
    }
    if (hudElements.moves) {
      hudElements.moves.textContent = String(gameState.movesRemaining);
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
    if (gameState.entities.player) {
      gameState.entities.player.update(dt);
      valveManager.update(dt, gameState.entities.player);
      hyphaeNetwork.update(dt, gameState.entities.player);
    }
    pressureSystem.update(dt);
    trayManager.update(dt);
    syncHud();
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
    if (gameState.entities.player) {
      gameState.entities.player.render(ctx);
    }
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
    gameState.isRunning = true;
    lastTimestamp = 0;
    window.requestAnimationFrame(gameLoop);
  }

  window.addEventListener("DOMContentLoaded", initGame);
})();

/**
 * Level definitions and loader for Mycelium Autoclave.
 */
const levelManager = {
  levels: {
    1: {
      name: "Level 1: Controlled Tutorial Room",
      moveBudget: 10,
      initialPressure: 45,
      playerStart: { x: 80, y: GAME_CONFIG.CANVAS.HEIGHT - 56 - 48 },
      hint: "A/D or Arrows: Move | Space/Click: Jump | E: Switch Valve | Keep Pressure SAFE (25%-85%)",
      platforms: [
        { x: 140, y: 450, width: 170, height: 20, type: "fungal" },
        { x: 380, y: 370, width: 190, height: 22, type: "solid" },
        { x: 640, y: 300, width: 180, height: 20, type: "fungal" },
      ],
      nodes: [
        { id: 0, x: 225, y: 426, radius: 16, active: true, label: "CORE" },
        { id: 1, x: 475, y: 346, radius: 15, active: false, label: "V-1" },
        { id: 2, x: 730, y: 276, radius: 15, active: false, label: "V-2" },
        // Dormant spore dead-end nodes (inactive initially)
        { id: 3, x: 110, y: 240, radius: 12, active: false, label: "DORMANT" },
        { id: 4, x: 840, y: 190, radius: 12, active: false, label: "DORMANT" },
      ],
      edges: [
        [0, 1],
        [1, 2],
        [0, 3],
        [2, 4],
      ],
      valves: [
        { id: 0, x: 475, y: 346, radius: 18, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 1, label: "V-1" },
        { id: 1, x: 730, y: 276, radius: 18, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 2, label: "V-2" },
      ],
      trays: [
        { id: 0, x: 410, y: 332, width: 44, height: 18, valveId: 0, requiredPressure: 35, progress: 0, sterilized: false, failed: false, label: "T-1" },
        { id: 1, x: 665, y: 262, width: 44, height: 18, valveId: 1, requiredPressure: 45, progress: 0, sterilized: false, failed: false, label: "T-2" },
      ],
    },
    2: {
      name: "Level 2: Deep Mycelial Vault",
      moveBudget: 12,
      initialPressure: 35,
      playerStart: { x: 70, y: GAME_CONFIG.CANVAS.HEIGHT - 56 - 48 },
      hint: "Level 2: Balance 3 valves within SAFE pressure (25%-85%) to sterilize all trays!",
      platforms: [
        { x: 110, y: 455, width: 150, height: 20, type: "fungal" },
        { x: 340, y: 375, width: 160, height: 22, type: "solid" },
        { x: 590, y: 300, width: 160, height: 20, type: "fungal" },
        { x: 350, y: 215, width: 150, height: 22, type: "solid" },
      ],
      nodes: [
        { id: 0, x: 185, y: 431, radius: 16, active: true, label: "CORE" },
        { id: 1, x: 420, y: 351, radius: 15, active: false, label: "V-1" },
        { id: 2, x: 670, y: 276, radius: 15, active: false, label: "V-2" },
        { id: 3, x: 425, y: 191, radius: 15, active: false, label: "V-3" },
      ],
      edges: [
        [0, 1],
        [1, 2],
        [1, 3],
        [2, 3],
      ],
      valves: [
        { id: 0, x: 420, y: 351, radius: 18, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 1, label: "V-1" },
        { id: 1, x: 670, y: 276, radius: 18, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 2, label: "V-2" },
        { id: 2, x: 425, y: 191, radius: 18, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 3, label: "V-3" },
      ],
      trays: [
        { id: 0, x: 355, y: 337, width: 44, height: 18, valveId: 0, requiredPressure: 40, progress: 0, sterilized: false, failed: false, label: "T-1" },
        { id: 1, x: 605, y: 262, width: 44, height: 18, valveId: 1, requiredPressure: 55, progress: 0, sterilized: false, failed: false, label: "T-2" },
        { id: 2, x: 365, y: 177, width: 44, height: 18, valveId: 2, requiredPressure: 65, progress: 0, sterilized: false, failed: false, label: "T-3" },
      ],
    },
  },

  /**
   * Loads a level by number into the active game systems.
   * @param {number} levelNum
   */
  loadLevel(levelNum) {
    const data = this.levels[levelNum] || this.levels[1];
    gameState.currentLevel = levelNum;
    gameState.movesRemaining = data.moveBudget;
    gameState.maxMoves = data.moveBudget;
    gameState.pressure = data.initialPressure;

    gameState.entities.platforms = data.platforms.map((p) => ({ ...p }));
    hyphaeNetwork.nodes = data.nodes.map((n) => ({ ...n }));
    hyphaeNetwork.edges = data.edges.map((e) => [...e]);
    valveManager.valves = data.valves.map((v) => ({ ...v }));
    trayManager.trays = data.trays.map((t) => ({ ...t }));

    gameState.entities.player = new Player(data.playerStart.x, data.playerStart.y);
  },

  /**
   * Renders the current level's tutorial hint banner.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderHint(ctx) {
    const data = this.levels[gameState.currentLevel];
    if (!data || !data.hint) return;

    ctx.save();
    ctx.font = "12px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(230, 244, 241, 0.78)";
    ctx.fillText(data.hint, GAME_CONFIG.CANVAS.WIDTH / 2, GAME_CONFIG.CANVAS.HEIGHT - 22);
    ctx.restore();
  },
};

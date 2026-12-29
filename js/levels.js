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
      hazards: [
        { baseX: 520, baseY: 515, radius: 13, rangeX: 110, rangeY: 0, speed: 1.8, phase: 0 },
      ],
    },
    2: {
      name: "Level 2: High-Pressure Fungal Chamber",
      moveBudget: 10,
      initialPressure: 30,
      playerStart: { x: 60, y: GAME_CONFIG.CANVAS.HEIGHT - 56 - 48 },
      hint: "Level 2: Master the 4-valve hyphae network within SAFE pressure (25%-85%)!",
      platforms: [
        { x: 90, y: 460, width: 140, height: 20, type: "fungal" },
        { x: 300, y: 385, width: 150, height: 22, type: "solid" },
        { x: 530, y: 320, width: 150, height: 20, type: "fungal" },
        { x: 740, y: 245, width: 150, height: 22, type: "solid" },
        { x: 330, y: 220, width: 150, height: 20, type: "fungal" },
      ],
      nodes: [
        { id: 0, x: 160, y: 436, radius: 16, active: true, label: "CORE" },
        { id: 1, x: 375, y: 361, radius: 15, active: false, label: "V-1" },
        { id: 2, x: 605, y: 296, radius: 15, active: false, label: "V-2" },
        { id: 3, x: 815, y: 221, radius: 15, active: false, label: "V-3" },
        { id: 4, x: 405, y: 196, radius: 15, active: false, label: "V-4" },
        { id: 5, x: 540, y: 130, radius: 12, active: false, label: "DORMANT" },
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [1, 4],
        [2, 4],
        [4, 3],
        [4, 5],
      ],
      valves: [
        { id: 0, x: 375, y: 361, radius: 18, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 1, label: "V-1" },
        { id: 1, x: 605, y: 296, radius: 18, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 2, label: "V-2" },
        { id: 2, x: 815, y: 221, radius: 18, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 3, label: "V-3" },
        { id: 3, x: 405, y: 196, radius: 18, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 4, label: "V-4" },
      ],
      trays: [
        { id: 0, x: 315, y: 347, width: 44, height: 18, valveId: 0, requiredPressure: 40, progress: 0, sterilized: false, failed: false, label: "T-1" },
        { id: 1, x: 545, y: 282, width: 44, height: 18, valveId: 1, requiredPressure: 55, progress: 0, sterilized: false, failed: false, label: "T-2" },
        { id: 2, x: 755, y: 207, width: 44, height: 18, valveId: 2, requiredPressure: 65, progress: 0, sterilized: false, failed: false, label: "T-3" },
        { id: 3, x: 345, y: 182, width: 44, height: 18, valveId: 3, requiredPressure: 75, progress: 0, sterilized: false, failed: false, label: "T-4" },
      ],
      hazards: [
        { baseX: 480, baseY: 515, radius: 14, rangeX: 140, rangeY: 0, speed: 2.2, phase: 0 },
        { baseX: 495, baseY: 280, radius: 12, rangeX: 0, rangeY: 65, speed: 2.4, phase: 1.2 },
        { baseX: 690, baseY: 180, radius: 12, rangeX: 80, rangeY: 0, speed: 2.0, phase: 2.4 },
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
    hazardManager.init(data.hazards || []);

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

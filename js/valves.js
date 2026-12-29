/**
 * Interactive autoclave steam valves connected to the hyphae network.
 */
const valveManager = {
  valves: [],
  interactRange: 58,
  wasInteractDown: false,

  /**
   * Initializes steam valves linked to hyphae network nodes.
   */
  init() {
    this.valves = [
      { id: 0, x: 175, y: 256, radius: 18, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 1, label: "V-1" },
      { id: 1, x: 470, y: 336, radius: 18, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 2, label: "V-2" },
      { id: 2, x: 480, y: 181, radius: 18, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 3, label: "V-3" },
      { id: 3, x: 720, y: 266, radius: 20, isOpen: false, rotation: 0, targetRotation: 0, nodeId: 4, label: "MAIN" },
    ];
    this.wasInteractDown = false;
  },

  /**
   * Returns the nearest valve within interaction range of the player, or null.
   * @param {Player} player
   */
  getNearestValve(player) {
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    let best = null;
    let bestDist = this.interactRange;

    for (const valve of this.valves) {
      const dist = Math.hypot(px - valve.x, py - valve.y);
      if (dist <= bestDist) {
        bestDist = dist;
        best = valve;
      }
    }
    return best;
  },

  /**
   * Toggles a valve open/closed and syncs its connected hyphae node.
   * @param {object} valve
   */
  toggleValve(valve) {
    if (gameState.movesRemaining <= 0) {
      camera.shake(2, 0.1);
      return;
    }

    gameState.movesRemaining -= 1;
    valve.isOpen = !valve.isOpen;
    valve.targetRotation = valve.isOpen ? Math.PI / 2 : 0;

    const node = hyphaeNetwork.nodes.find((n) => n.id === valve.nodeId);
    if (node) {
      node.active = valve.isOpen;
    }

    if (valve.isOpen) {
      gameState.score += 50;
      gameState.pressure = Math.min(GAME_CONFIG.AUTOCLAVE.MAX_PRESSURE, gameState.pressure + 8);
    }

    // Refund 1 step only when an exact pressure match with a tray's target is achieved
    const roundedPressure = Math.round(gameState.pressure);
    const exactMatch = trayManager.trays.some(
      (t) => !t.sterilized && !t.failed && t.requiredPressure === roundedPressure
    );
    if (exactMatch) {
      gameState.movesRemaining = Math.min(gameState.maxMoves, gameState.movesRemaining + 1);
    }

    audioManager.playValveSwitch(valve.isOpen);
    particleSystem.emit(valve.x, valve.y, valve.isOpen ? "#2ee6a6" : "#ff6b4a", 14);
    camera.shake(3, 0.14);
  },

  /**
   * Updates valve rotation animations and player switching input.
   * @param {number} dt
   * @param {Player} player
   */
  update(dt, player) {
    for (const valve of this.valves) {
      const diff = valve.targetRotation - valve.rotation;
      valve.rotation += diff * Math.min(1, dt * 10);
    }

    if (!player) return;
    const interactDown = Boolean(gameState.input.keys.KeyE || gameState.input.keys.Enter);
    const justPressed = interactDown && !this.wasInteractDown;
    this.wasInteractDown = interactDown;

    if (justPressed) {
      const nearest = this.getNearestValve(player);
      if (nearest) {
        this.toggleValve(nearest);
      }
    }
  },

  /**
   * Renders steam valves, rotating handwheels, and current valve states.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Player} player
   */
  render(ctx, player) {
    const nearest = player ? this.getNearestValve(player) : null;

    for (const valve of this.valves) {
      ctx.save();
      ctx.translate(valve.x, valve.y);

      // Valve housing
      ctx.beginPath();
      ctx.arc(0, 0, valve.radius, 0, Math.PI * 2);
      ctx.fillStyle = valve.isOpen ? "rgba(46, 230, 166, 0.22)" : "rgba(255, 107, 74, 0.15)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = valve.isOpen ? "#2ee6a6" : "#ff6b4a";
      ctx.stroke();

      // Rotating handwheel spokes
      ctx.save();
      ctx.rotate(valve.rotation);
      ctx.strokeStyle = valve.isOpen ? "#9eff6e" : "#c8d6d3";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-valve.radius + 4, 0);
      ctx.lineTo(valve.radius - 4, 0);
      ctx.moveTo(0, -valve.radius + 4);
      ctx.lineTo(0, valve.radius - 4);
      ctx.stroke();
      ctx.restore();

      // Valve state label
      ctx.font = "700 10px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = valve.isOpen ? "#9eff6e" : "#ff6b4a";
      ctx.fillText(valve.isOpen ? "OPEN" : "CLOSED", 0, valve.radius + 13);

      // Interaction prompt
      if (nearest && nearest.id === valve.id) {
        ctx.font = "700 11px Consolas, monospace";
        ctx.fillStyle = "#e6f4f1";
        ctx.fillText("[E] SWITCH", 0, -valve.radius - 10);
      }

      ctx.restore();
    }
  },
};

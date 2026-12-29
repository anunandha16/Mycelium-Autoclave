/**
 * Interconnected fungal hyphae network and interactive autoclave nodes.
 */
const hyphaeNetwork = {
  nodes: [],
  edges: [],
  interactRange: 58,
  wasInteractDown: false,

  /**
   * Initializes default hyphae nodes and connecting paths.
   */
  init() {
    this.nodes = [
      { id: 0, x: 220, y: 416, radius: 16, active: true, label: "CORE" },
      { id: 1, x: 175, y: 256, radius: 14, active: false, label: "N-1" },
      { id: 2, x: 470, y: 336, radius: 14, active: false, label: "N-2" },
      { id: 3, x: 480, y: 181, radius: 14, active: false, label: "N-3" },
      { id: 4, x: 720, y: 266, radius: 16, active: false, label: "VALVE" },
    ];
    this.edges = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [2, 4],
      [3, 4],
    ];
    this.wasInteractDown = false;
  },

  /**
   * Returns the nearest node within interaction range of the player, or null.
   * @param {Player} player
   */
  getNearestNode(player) {
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    let best = null;
    let bestDist = this.interactRange;

    for (const node of this.nodes) {
      const dist = Math.hypot(px - node.x, py - node.y);
      if (dist <= bestDist) {
        bestDist = dist;
        best = node;
      }
    }
    return best;
  },

  /**
   * Updates player interaction with autoclave hyphae nodes.
   * @param {number} dt
   * @param {Player} player
   */
  update(dt, player) {
    if (!player) return;

    const interactDown = Boolean(gameState.input.keys.KeyE || gameState.input.keys.Enter);
    const justPressed = interactDown && !this.wasInteractDown;
    this.wasInteractDown = interactDown;

    if (justPressed) {
      const nearest = this.getNearestNode(player);
      if (nearest && !nearest.active) {
        nearest.active = true;
        gameState.score += 50;
        camera.shake(3, 0.15);
      }
    }
  },

  /**
   * Renders hyphae connecting paths and interactive autoclave nodes.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Player} player
   */
  render(ctx, player) {
    // Draw connecting hyphae paths
    for (const [aId, bId] of this.edges) {
      const a = this.nodes[aId];
      const b = this.nodes[bId];
      if (!a || !b) continue;

      const bothActive = a.active && b.active;
      const oneActive = a.active || b.active;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2 + 18;
      ctx.quadraticCurveTo(midX, midY, b.x, b.y);

      if (bothActive) {
        ctx.strokeStyle = "#9eff6e";
        ctx.lineWidth = 3.5;
        ctx.shadowColor = "#2ee6a6";
        ctx.shadowBlur = 10;
      } else if (oneActive) {
        ctx.strokeStyle = "rgba(46, 230, 166, 0.45)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
      } else {
        ctx.strokeStyle = "rgba(127, 160, 154, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 8]);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Draw nodes
    const nearest = player ? this.getNearestNode(player) : null;
    for (const node of this.nodes) {
      const pulse = 0.7 + 0.3 * Math.sin(gameState.elapsedTime * 3 + node.id);

      ctx.save();
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = node.active ? "rgba(46, 230, 166, 0.25)" : "rgba(14, 23, 29, 0.85)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = node.active
        ? `rgba(158, 255, 110, ${pulse.toFixed(2)})`
        : "#4a6663";
      ctx.stroke();

      // Inner core dot
      ctx.beginPath();
      ctx.arc(node.x, node.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = node.active ? "#9eff6e" : "#4a6663";
      ctx.fill();

      // Interaction prompt
      if (nearest && nearest.id === node.id && !node.active) {
        ctx.font = "700 12px Consolas, monospace";
        ctx.fillStyle = "#e6f4f1";
        ctx.textAlign = "center";
        ctx.fillText("[E] ACTIVATE", node.x, node.y - node.radius - 10);
      }
      ctx.restore();
    }
  },
};

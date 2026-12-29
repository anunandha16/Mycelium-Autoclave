/**
 * Autoclave pressure system with safe limits and visual gauge rendering.
 */
const pressureSystem = {
  MIN_SAFE: 25,
  MAX_SAFE: 85,
  status: "SAFE",

  /**
   * Initializes pressure system state.
   */
  init() {
    gameState.pressure = 55;
    this.status = "SAFE";
  },

  /**
   * Updates chamber pressure based on open/closed tray valves.
   * @param {number} dt - Delta time in seconds.
   */
  update(dt) {
    const openValves = valveManager.valves.filter((v) => v.isOpen).length;
    const closedValves = valveManager.valves.length - openValves;

    const netRate = openValves * 4.5 - closedValves * 1.4;
    gameState.pressure = Math.max(
      0,
      Math.min(GAME_CONFIG.AUTOCLAVE.MAX_PRESSURE, gameState.pressure + netRate * dt)
    );

    if (gameState.pressure < this.MIN_SAFE) {
      this.status = "LOW";
    } else if (gameState.pressure > this.MAX_SAFE) {
      this.status = "HIGH";
    } else {
      this.status = "SAFE";
    }
  },

  /**
   * Renders the visual autoclave pressure gauge and safe-zone markers.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const barX = GAME_CONFIG.CANVAS.WIDTH - 34;
    const barY = 72;
    const barW = 16;
    const barH = 180;

    ctx.save();

    // Gauge background
    ctx.fillStyle = "rgba(7, 11, 14, 0.8)";
    ctx.fillRect(barX - 4, barY - 4, barW + 8, barH + 8);
    ctx.strokeStyle = "#2b4248";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(barX - 4, barY - 4, barW + 8, barH + 8);

    // Safe zone band
    const safeTop = barY + barH * (1 - this.MAX_SAFE / 100);
    const safeBottom = barY + barH * (1 - this.MIN_SAFE / 100);
    ctx.fillStyle = "rgba(46, 230, 166, 0.14)";
    ctx.fillRect(barX, safeTop, barW, safeBottom - safeTop);

    // Current pressure fill
    const fillH = barH * (gameState.pressure / 100);
    const fillY = barY + barH - fillH;
    let fillColor = "#2ee6a6";
    if (this.status === "LOW") {
      fillColor = "#f5b041";
    } else if (this.status === "HIGH") {
      fillColor = "#ff6b4a";
    }
    ctx.fillStyle = fillColor;
    ctx.fillRect(barX, fillY, barW, fillH);

    // Safe limit ticks
    ctx.strokeStyle = "#e6f4f1";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(barX - 3, safeTop);
    ctx.lineTo(barX + barW + 3, safeTop);
    ctx.moveTo(barX - 3, safeBottom);
    ctx.lineTo(barX + barW + 3, safeBottom);
    ctx.stroke();

    // Status label
    ctx.font = "700 10px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = fillColor;
    ctx.fillText(this.status, barX + barW / 2, barY + barH + 16);

    ctx.restore();
  },
};
